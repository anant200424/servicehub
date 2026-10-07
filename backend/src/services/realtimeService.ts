import { Response } from 'express';

export interface IRealtimeSubscriber {
  id: string;
  userId?: string;
  role?: string;
  res: Response;
  interests?: {
    location?: [number, number]; // [lng, lat]
    radiusKm?: number;
    bookingId?: string;
  };
}

export class RealtimeService {
  private static instance: RealtimeService | null = null;
  private subscribers: Map<string, IRealtimeSubscriber> = new Map();
  private heartbeatInterval: NodeJS.Timeout | null = null;

  private constructor() {
    // Send periodic SSE comment heartbeat every 25 seconds to prevent proxy timeouts
    this.heartbeatInterval = setInterval(() => {
      this.broadcastHeartbeat();
    }, 25000).unref();

  }

  public static getInstance(): RealtimeService {
    if (!RealtimeService.instance) {
      RealtimeService.instance = new RealtimeService();
    }
    return RealtimeService.instance;
  }

  /**
   * Register a new client SSE response stream
   */
  public addSubscriber(
    id: string,
    res: Response,
    userId?: string,
    role?: string,
    interests?: { location?: [number, number]; radiusKm?: number; bookingId?: string }
  ): void {
    // Set proper SSE streaming headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // For Nginx / Cloudflare
    res.flushHeaders?.();

    // Initial connection acknowledgment
    res.write(`data: ${JSON.stringify({ event: 'connected', subscriberId: id, timestamp: new Date().toISOString() })}\n\n`);

    this.subscribers.set(id, { id, userId, role, res, interests });

    res.on('close', () => {
      this.removeSubscriber(id);
    });
  }

  public getSubscriberCount(): number {
    return this.subscribers.size;
  }

  /**
   * Remove subscriber on connection close
   */
  public removeSubscriber(id: string): void {
    this.subscribers.delete(id);
  }

  /**
   * Update client interests (e.g. customer moved map center or opened an active booking)
   */
  public updateInterests(
    id: string,
    interests: { location?: [number, number]; radiusKm?: number; bookingId?: string }
  ): void {
    const sub = this.subscribers.get(id);
    if (sub) {
      sub.interests = { ...sub.interests, ...interests };
    }
  }

  /**
   * Broadcast a provider state change (online, offline, location_updated, busy)
   * Only transmits to clients within reasonable geographic radius or looking at that service
   */
  public broadcastProviderEvent(
    event: 'provider:available' | 'provider:offline' | 'provider:location_updated' | 'provider:busy',
    data: {
      providerId: string;
      businessName: string;
      location?: [number, number]; // [lng, lat]
      rating?: number;
      serviceIds?: string[];
      isOnline: boolean;
      updatedAt?: string;
    }
  ): void {
    const payload = JSON.stringify({ event, data, timestamp: new Date().toISOString() });

    for (const [id, sub] of this.subscribers.entries()) {
      try {
        // If client specified a geographic focus, only broadcast if in relevant radius
        if (data.location && sub.interests?.location && sub.interests?.radiusKm) {
          const dist = this.quickDistanceKm(data.location, sub.interests.location);
          if (dist > (sub.interests.radiusKm || 25)) {
            continue; // Skip out-of-bounds subscribers to conserve bandwidth
          }
        }
        sub.res.write(`event: ${event}\ndata: ${payload}\n\n`);
      } catch {
        this.removeSubscriber(id);
      }
    }
  }

  /**
   * Secure booking tracking broadcast (strictly sent ONLY to the customer and provider associated with this booking)
   */
  public broadcastBookingTracking(
    bookingId: string,
    data: {
      bookingNumber: string;
      status: string;
      providerLocation?: [number, number];
      etaMinutes?: number;
      updatedAt: string;
    },
    authorizedUserIds: string[]
  ): void {
    const payload = JSON.stringify({
      event: 'booking:tracking_update',
      bookingId,
      data,
      timestamp: new Date().toISOString(),
    });

    for (const [id, sub] of this.subscribers.entries()) {
      if (sub.userId && authorizedUserIds.includes(sub.userId)) {
        try {
          sub.res.write(`event: booking:tracking_update\ndata: ${payload}\n\n`);
        } catch {
          this.removeSubscriber(id);
        }
      }
    }
  }

  private broadcastHeartbeat(): void {
    for (const [id, sub] of this.subscribers.entries()) {
      try {
        sub.res.write(`: heartbeat\n\n`);
      } catch {
        this.removeSubscriber(id);
      }
    }
  }

  private quickDistanceKm(pointA: [number, number], pointB: [number, number]): number {
    const [lon1, lat1] = pointA;
    const [lon2, lat2] = pointB;
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

export const realtimeService = RealtimeService.getInstance();

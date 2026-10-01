import crypto from 'crypto';

export interface IPendingAction {
  actionId: string;
  userId: string;
  sessionId?: string;
  toolName: string;
  params: any;
  summary: {
    title: string;
    description: string;
    serviceName?: string;
    providerName?: string;
    scheduledDate?: string;
    scheduledTimeSlot?: string;
    estimatedPrice?: number;
    currency?: string;
    bookingNumber?: string;
    items?: Array<{ label: string; value: string | number }>;
  };
  createdAt: number;
  expiresAt: number;
}

export class ConfirmationService {
  private static instance: ConfirmationService | null = null;
  private pendingActions: Map<string, IPendingAction> = new Map();
  private readonly ttlMs: number = 15 * 60 * 1000; // 15 minutes TTL

  private constructor() {
    // Background garbage collection every 5 minutes
    setInterval(() => {
      this.cleanupExpired();
    }, 5 * 60 * 1000).unref();
  }

  public static getInstance(): ConfirmationService {
    if (!ConfirmationService.instance) {
      ConfirmationService.instance = new ConfirmationService();
    }
    return ConfirmationService.instance;
  }

  /**
   * Generates a cryptographically random, secure pending confirmation action
   */
  public createPendingAction(
    userId: string,
    toolName: string,
    params: any,
    summary: IPendingAction['summary'],
    sessionId?: string
  ): IPendingAction {
    const actionId = `act_${crypto.randomBytes(16).toString('hex')}`;
    const now = Date.now();

    const action: IPendingAction = {
      actionId,
      userId,
      sessionId,
      toolName,
      params,
      summary,
      createdAt: now,
      expiresAt: now + this.ttlMs,
    };

    this.pendingActions.set(actionId, action);
    return action;
  }

  /**
   * Retrieves pending action, enforcing user/session ownership and expiration check
   */
  public getPendingAction(actionId: string, userId?: string, sessionId?: string): IPendingAction | null {
    const action = this.pendingActions.get(actionId);
    if (!action) return null;

    if (Date.now() > action.expiresAt) {
      this.pendingActions.delete(actionId);
      return null;
    }

    // Enforce ownership: only the user or session that initiated the action can access it
    if (userId && action.userId && action.userId !== userId) {
      if (!sessionId || action.sessionId !== sessionId) {
        return null;
      }
    }

    return action;
  }

  /**
   * Consumes (executes and immediately invalidates) the pending action to prevent replay attacks
   */
  public consumePendingAction(actionId: string, userId?: string, sessionId?: string): IPendingAction | null {
    const action = this.getPendingAction(actionId, userId, sessionId);
    if (!action) return null;

    this.pendingActions.delete(actionId);
    return action;
  }

  /**
   * Retrieves the latest active pending action for a specific user or session
   */
  public getLatestPendingAction(identifier: { userId?: string; sessionId?: string }): IPendingAction | null {
    const now = Date.now();
    let latest: IPendingAction | null = null;
    for (const action of this.pendingActions.values()) {
      const matchesUser = identifier.userId && action.userId === identifier.userId;
      const matchesSession = identifier.sessionId && action.sessionId === identifier.sessionId;
      if ((matchesUser || matchesSession) && now <= action.expiresAt) {
        if (!latest || action.createdAt > latest.createdAt) {
          latest = action;
        }
      }
    }
    return latest;
  }

  /**
   * Retrieves the latest active pending action for a specific user (backward compatible)
   */
  public getLatestPendingActionForUser(userId: string): IPendingAction | null {
    return this.getLatestPendingAction({ userId });
  }

  /**
   * Explicitly cancels and discards a pending action
   */
  public cancelPendingAction(actionId: string, userId?: string): boolean {
    const action = this.getPendingAction(actionId, userId);
    if (!action) return false;

    this.pendingActions.delete(actionId);
    return true;
  }

  private cleanupExpired(): void {
    const now = Date.now();
    for (const [id, action] of this.pendingActions.entries()) {
      if (now > action.expiresAt) {
        this.pendingActions.delete(id);
      }
    }
  }
}

export const confirmationService = ConfirmationService.getInstance();

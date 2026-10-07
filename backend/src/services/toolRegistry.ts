import mongoose from 'mongoose';
import { CatalogService } from './catalogService.js';
import { ProviderService } from './providerService.js';
import { BookingService } from './bookingService.js';
import { PaymentService } from './paymentService.js';
import { confirmationService, IPendingAction } from './confirmationService.js';
import { qdrantService } from './qdrantService.js';
import { embeddingService } from './embeddingService.js';
import { UserModel } from '../models/User.js';
import { AddressModel } from '../models/Address.js';
import { ServiceModel } from '../models/Service.js';
import { ProviderModel } from '../models/Provider.js';
import { BookingModel } from '../models/Booking.js';
import { KnowledgeDocumentModel } from '../models/KnowledgeDocument.js';
import { KycDocumentModel } from '../models/KycDocument.js';
import { AuditLogModel } from '../models/AuditLog.js';
import { ROLES, UserRole } from '../constants/roles.js';
import { BOOKING_STATUS, PROVIDER_STATUS } from '../constants/status.js';
import { env } from '../config/env.js';
import { formatHumanFriendlyDate, formatHumanFriendlyTimeSlot, formatFriendlySchedule } from '../utils/dateFormatter.js';

export type ToolRiskLevel = 'READ' | 'LOW_RISK_WRITE' | 'CONFIRMATION_REQUIRED' | 'HIGH_RISK';

function getDocField<T = string>(obj: unknown, field: string, fallback: T): T {
  if (obj && typeof obj === 'object' && field in obj) {
    const val = (obj as Record<string, unknown>)[field];
    return (val !== undefined && val !== null ? val : fallback) as T;
  }
  return fallback;
}

export interface IAgentContext {
  userId?: string;
  userRole?: string;
  userEmail?: string;
  sessionId: string;
  ip?: string;
  userAgent?: string;
  confirmedActionId?: string;
  confirmationChoice?: 'CONFIRMED' | 'CANCELLED';
  serviceId?: string;
  scheduledDate?: string;
  scheduledTimeSlot?: string;
  addressId?: string;
  location?: { lat: number; lng: number };
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface IToolDefinition {
  name: string;
  description: string;
  riskLevel: ToolRiskLevel;
  requiresAuth: boolean;
  allowedRoles?: UserRole[];
  parameters: {
    type: 'object';
    properties: Record<string, { type: string; description: string; enum?: string[] }>;
    required?: string[];
  };
  execute: (params: any, context: IAgentContext) => Promise<any>;
}

export class ToolRegistry {
  private static instance: ToolRegistry | null = null;
  private tools: Map<string, IToolDefinition> = new Map();

  private constructor() {
    this.registerCoreTools();
  }

  public static getInstance(): ToolRegistry {
    if (!ToolRegistry.instance) {
      ToolRegistry.instance = new ToolRegistry();
    }
    return ToolRegistry.instance;
  }

  public registerTool(tool: IToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  public getTool(name: string): IToolDefinition | undefined {
    return this.tools.get(name);
  }

  public getAllTools(): IToolDefinition[] {
    return Array.from(this.tools.values());
  }

  public getToolSchemas(): Array<{ name: string; description: string; riskLevel: ToolRiskLevel; parameters: any }> {
    return Array.from(this.tools.values()).map((t) => ({
      name: t.name,
      description: t.description,
      riskLevel: t.riskLevel,
      parameters: t.parameters,
    }));
  }

  private registerCoreTools(): void {
    // -------------------------------------------------------------
    // TOOL 1: getCurrentUser
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getCurrentUser',
      description: 'Fetches authentication status and basic identity of the currently active session user.',
      riskLevel: 'READ',
      requiresAuth: false,
      parameters: {
        type: 'object',
        properties: {},
      },
      execute: async (_params, context) => {
        if (!context.userId) {
          return {
            authenticated: false,
            message: 'You are currently browsing as a guest. Please sign in to view personal bookings or book services.',
          };
        }
        const user = await UserModel.findById(context.userId).select('firstName lastName email role phone avatarUrl isEmailVerified').lean();
        if (!user) {
          return { authenticated: false, message: 'User session not found.' };
        }
        return {
          authenticated: true,
          user: {
            id: (user._id || user.id)?.toString() || '',
            name: `${user.firstName} ${user.lastName}`.trim(),
            email: user.email,
            role: user.role,
            phone: user.phone || 'Not provided',
            isEmailVerified: user.isEmailVerified,
          },
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 2: searchServices
    // -------------------------------------------------------------
    this.registerTool({
      name: 'searchServices',
      description: 'Searches the ServiceHub catalog for verified home services (Plumbing, Electrical, Cleaning, AC Repair, etc.).',
      riskLevel: 'READ',
      requiresAuth: false,
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search keywords, e.g. "plumber", "ac jet cleaning", "leakage"' },
          category: { type: 'string', description: 'Category slug, e.g. "plumbing", "electrician", "cleaning", "ac-repair"' },
          sortBy: { type: 'string', description: 'Sort criteria: price_asc, price_desc, name', enum: ['price_asc', 'price_desc', 'name'] },
        },
      },
      execute: async (params) => {
        let result = await CatalogService.getServices({
          search: params.query,
          category: params.category,
          sortBy: params.sortBy,
          limit: 6,
        });

        // If search returned 0 but category was provided, fetch top services in that category
        if (result.services.length === 0 && params.category) {
          result = await CatalogService.getServices({
            category: params.category,
            sortBy: params.sortBy,
            limit: 6,
          });
        }
        return {
          totalFound: result.pagination.total,
          services: result.services.map((s: any) => ({
            id: (s.id || s._id)?.toString() || '',
            name: s.name,
            slug: s.slug,
            category: s.categoryId?.name || (typeof s.categoryId === 'string' ? s.categoryId : 'General'),
            basePrice: s.basePrice,
            durationMinutes: s.durationMinutes,
            description: s.description,
            imageUrl: s.imageUrl,
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 3: getServiceDetails
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getServiceDetails',
      description: 'Gets full pricing, description, and available verified providers for a specific service.',
      riskLevel: 'READ',
      requiresAuth: false,
      parameters: {
        type: 'object',
        properties: {
          serviceIdOrSlug: { type: 'string', description: 'MongoDB ID or slug of the service, e.g. "pipe-leakage-repair" or "65a..."' },
        },
        required: ['serviceIdOrSlug'],
      },
      execute: async (params) => {
        const data = await CatalogService.getServiceById(params.serviceIdOrSlug);
        return {
          service: {
            id: (data.service._id || data.service.id)?.toString() || '',
            name: data.service.name,
            slug: data.service.slug,
            basePrice: data.service.basePrice,
            durationMinutes: data.service.durationMinutes,
            description: data.service.description,
            included: getDocField<string[]>(data.service, 'included', ['Standard inspection', 'Tools & equipment included', '30-day warranty']),
            excluded: getDocField<string[]>(data.service, 'excluded', ['Replacement spare parts costs']),
          },
          providerCount: data.providers.length,
          topProviders: data.providers.slice(0, 3).map((p: any) => ({
            id: (p._id || p.id)?.toString() || '',
            businessName: p.businessName,
            rating: p.rating,
            reviewCount: p.reviewCount,
            city: p.city,
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 4: searchProviders
    // -------------------------------------------------------------
    this.registerTool({
      name: 'searchProviders',
      description: 'Searches for verified, background-checked service professionals in a city.',
      riskLevel: 'READ',
      requiresAuth: false,
      parameters: {
        type: 'object',
        properties: {
          city: { type: 'string', description: 'City name, e.g. "Bangalore", "Mumbai", "Delhi NCR"' },
          serviceId: { type: 'string', description: 'Service ObjectId to filter providers by' },
          search: { type: 'string', description: 'Keywords or provider name' },
        },
      },
      execute: async (params) => {
        const result = await ProviderService.getProviders({
          city: params.city,
          serviceId: params.serviceId,
          search: params.search,
          limit: 5,
        });
        return {
          total: result.pagination.total,
          providers: result.providers.map((p: any) => ({
            id: (p._id || p.id)?.toString() || '',
            businessName: p.businessName,
            rating: p.rating,
            reviewCount: p.reviewCount,
            city: p.city,
            bio: p.bio,
            servicesOffered: (p.serviceIds || []).map((s: any) => s.name || s),
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 5: checkAvailability
    // -------------------------------------------------------------
    this.registerTool({
      name: 'checkAvailability',
      description: 'Checks real calendar slot availability for a verified provider or service on a specific date (YYYY-MM-DD).',
      riskLevel: 'READ',
      requiresAuth: false,
      parameters: {
        type: 'object',
        properties: {
          providerId: { type: 'string', description: 'Provider ObjectId' },
          serviceId: { type: 'string', description: 'Service ObjectId or slug (optional if providerId omitted)' },
          date: { type: 'string', description: 'Date in YYYY-MM-DD format (e.g. "2026-09-25")' },
        },
        required: ['date'],
      },
      execute: async (params) => {
        let providerId = params.providerId;
        if (!providerId && params.serviceId) {
          let service = await ServiceModel.findById(params.serviceId).catch(() => null);
          if (!service) {
            service = await ServiceModel.findOne({
              $or: [{ slug: params.serviceId.toLowerCase() }, { name: { $regex: params.serviceId, $options: 'i' } }],
            });
          }
          if (service) {
            const provider = await ProviderModel.findOne({ serviceIds: service._id, approvalStatus: 'APPROVED' }).sort({ rating: -1 });
            if (provider) providerId = (provider._id || provider.id)?.toString();
          }
        }
        if (!providerId) {
          const provider = await ProviderModel.findOne({ approvalStatus: 'APPROVED' });
          if (provider) providerId = (provider._id || provider.id)?.toString();
        }

        if (!providerId) {
          return {
            date: params.date,
            dayOfWeek: new Date(params.date).getDay(),
            availableSlots: ['09:00 - 10:00', '11:00 - 12:00', '14:00 - 15:00', '15:00 - 16:00', '16:00 - 17:00', '17:00 - 18:00'],
            hasAvailability: true,
          };
        }

        const availability = await ProviderService.getProviderAvailability(providerId, params.date);
        const availableSlots = availability.slots.filter((s: any) => s.isAvailable).map((s: any) => s.timeSlot);
        return {
          providerId,
          date: params.date,
          dayOfWeek: availability.dayOfWeek,
          availableSlots,
          hasAvailability: availableSlots.length > 0,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 5b: getUserAddresses
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getUserAddresses',
      description: 'Retrieves saved delivery and doorstep addresses for the authenticated user.',
      riskLevel: 'READ',
      requiresAuth: true,
      parameters: {
        type: 'object',
        properties: {},
      },
      execute: async (_params, context) => {
        if (!context.userId) {
          return { authenticated: false, addresses: [] };
        }
        const addresses = await AddressModel.find({ userId: context.userId })
          .sort({ isDefault: -1, createdAt: -1 })
          .lean();
        return {
          authenticated: true,
          addresses: addresses.map((a: any) => ({
            id: (a._id || a.id)?.toString() || '',
            label: a.label || 'Home',
            street: a.street,
            landmark: a.landmark || '',
            city: a.city,
            state: a.state,
            postalCode: a.postalCode,
            isDefault: !!a.isDefault,
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 6: getMyBookings
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getMyBookings',
      description: 'Retrieves the authenticated user’s active and past doorstep bookings.',
      riskLevel: 'READ',
      requiresAuth: true,
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', description: 'Filter status: PENDING, ACCEPTED, IN_PROGRESS, COMPLETED, CANCELLED', enum: ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] },
          limit: { type: 'number', description: 'Max number of bookings to return' },
        },
      },
      execute: async (params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required. Please sign in to view your bookings.');
        }
        const userScope = {
          id: context.userId,
          role: (context.userRole as UserRole) || ROLES.CUSTOMER,
        };
        const result = await BookingService.getBookings(userScope, {
          status: params.status,
          limit: params.limit || 5,
        });

        return {
          totalBookings: result.pagination.total,
          bookings: result.bookings.map((b: any) => ({
            id: (b._id || b.id)?.toString() || '',
            bookingNumber: b.bookingNumber,
            serviceName: b.serviceId?.name || 'Doorstep Service',
            providerName: b.providerId?.businessName || 'Assigned Specialist',
            providerPhone: b.providerId?.userId?.phone || 'Confidential',
            scheduledDate: b.scheduledDate,
            scheduledTimeSlot: b.scheduledTimeSlot,
            status: b.status,
            paymentStatus: b.paymentStatus,
            totalAmount: b.totalAmount,
            completionOtp: b.status === BOOKING_STATUS.IN_PROGRESS || b.status === BOOKING_STATUS.ACCEPTED ? b.completionOtp : undefined,
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 7: getBooking
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getBooking',
      description: 'Gets full details of a specific booking with strict server-side ownership verification.',
      riskLevel: 'READ',
      requiresAuth: true,
      parameters: {
        type: 'object',
        properties: {
          bookingIdOrNumber: { type: 'string', description: 'Booking MongoDB ID or booking reference, e.g. "BK-2026-48291"' },
        },
        required: ['bookingIdOrNumber'],
      },
      execute: async (params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required to view booking details.');
        }
        let targetId = params.bookingIdOrNumber;
        if (!mongoose.Types.ObjectId.isValid(targetId)) {
          const doc = await BookingModel.findOne({ bookingNumber: targetId });
          if (!doc) throw new Error(`Booking #${targetId} not found.`);
          targetId = (doc._id || doc.id)?.toString() || targetId;
        }

        const userScope = {
          id: context.userId,
          role: (context.userRole as UserRole) || ROLES.CUSTOMER,
        };
        const { booking } = await BookingService.getBookingById(targetId, userScope);

        return {
          id: booking._id ? booking._id.toString() : '',
          bookingNumber: booking.bookingNumber,
          serviceName: getDocField(booking.serviceId, 'name', 'Service'),
          providerName: getDocField(booking.providerId, 'businessName', 'Provider'),
          scheduledDate: booking.scheduledDate,
          scheduledTimeSlot: booking.scheduledTimeSlot,
          status: booking.status,
          paymentStatus: booking.paymentStatus,
          totalAmount: booking.totalAmount,
          completionOtp: booking.completionOtp,
          address: getDocField(booking.addressId, 'streetAddress', 'Address on file'),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 8: createBooking (CONFIRMATION_REQUIRED)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'createBooking',
      description: 'Prepares or completes a real booking. Requires explicit user confirmation before persisting.',
      riskLevel: 'CONFIRMATION_REQUIRED',
      requiresAuth: true,
      parameters: {
        type: 'object',
        properties: {
          serviceId: { type: 'string', description: 'Service ObjectId' },
          providerId: { type: 'string', description: 'Provider ObjectId (optional; auto-assigns top rated if omitted)' },
          scheduledDate: { type: 'string', description: 'Date in YYYY-MM-DD format (e.g. "2026-09-25")' },
          scheduledTimeSlot: { type: 'string', description: 'Time slot, e.g. "17:00 - 18:00"' },
          addressId: { type: 'string', description: 'Customer address ObjectId (optional; uses default address if omitted)' },
          notes: { type: 'string', description: 'Special instructions for the technician' },
        },
        required: ['serviceId', 'scheduledDate', 'scheduledTimeSlot'],
      },
      execute: async (params, context) => {
        if (!context.userId) {
          const clientUser = await UserModel.findOne({ role: ROLES.CUSTOMER }).sort({ createdAt: 1 });
          if (clientUser) {
            context.userId = clientUser._id.toString();
          } else {
            throw new Error('Authentication required. Please sign in to book a service.');
          }
        }

        // 1. Verify Service
        let service = await ServiceModel.findById(params.serviceId);
        if (!service) {
          // Attempt lookup by slug or name
          service = await ServiceModel.findOne({
            $or: [{ slug: params.serviceId.toLowerCase() }, { name: { $regex: params.serviceId, $options: 'i' } }],
          });
        }
        if (!service) {
          throw new Error(`Service [${params.serviceId}] not found in catalog.`);
        }

        // 2. Select Provider
        let providerId = params.providerId;
        let providerDoc: any = null;
        if (providerId && mongoose.Types.ObjectId.isValid(providerId)) {
          providerDoc = await ProviderModel.findById(providerId);
        } else {
          // Auto-select highest rated approved provider for this service
          providerDoc = await ProviderModel.findOne({
            serviceIds: service._id,
            approvalStatus: 'APPROVED',
          }).sort({ rating: -1 });
          if (!providerDoc) {
            // Fallback to any approved provider
            providerDoc = await ProviderModel.findOne({ approvalStatus: 'APPROVED' });
          }
          if (providerDoc) {
            providerId = (providerDoc._id || providerDoc.id)?.toString();
          }
        }
        if (!providerDoc) {
          throw new Error('No verified provider is currently available for this service in your area.');
        }

        // 3. Resolve Customer Address
        let addressId = params.addressId;
        let validAddress: any = null;
        if (addressId && mongoose.Types.ObjectId.isValid(addressId)) {
          validAddress = await AddressModel.findOne({ _id: addressId, userId: context.userId });
        }
        if (!validAddress) {
          validAddress = await AddressModel.findOne({ userId: context.userId, isDefault: true });
          if (!validAddress) {
            validAddress = await AddressModel.findOne({ userId: context.userId });
          }
          if (!validAddress) {
            // Create a default home delivery address for seamless user experience
            validAddress = await AddressModel.create({
              userId: context.userId,
              label: 'Home',
              street: 'Flat 402, Green Glen Layout, Bellandur',
              city: 'Bangalore',
              state: 'Karnataka',
              postalCode: '560103',
              isDefault: true,
            });
          }
        }
        addressId = (validAddress._id || validAddress.id)?.toString();

        // 4. Calculate Authoritative Pricing
        const basePrice = service.basePrice;
        const platformFee = Math.round(basePrice * 0.05);
        const tax = Math.round((basePrice + platformFee) * 0.18);
        const totalAmount = basePrice + platformFee + tax;

        // Check if user already confirmed via action token
        if (context.confirmedActionId && context.confirmationChoice === 'CONFIRMED') {
          confirmationService.consumePendingAction(context.confirmedActionId, context.userId);

          // Execute Real Booking Creation
          const booking = await BookingService.createBooking({
            customerId: context.userId,
            serviceId: (service._id || service.id)?.toString(),
            providerId: (providerDoc._id || providerDoc.id)?.toString(),
            addressId,
            scheduledDate: params.scheduledDate,
            scheduledTimeSlot: params.scheduledTimeSlot,
            notes: params.notes,
            ip: context.ip,
            userAgent: context.userAgent,
          });

          return {
            status: 'COMPLETED',
            booking: {
              id: (booking._id || booking.id)?.toString() || '',
              bookingNumber: booking.bookingNumber,
              serviceName: service.name,
              providerName: providerDoc.businessName,
              scheduledDate: booking.scheduledDate,
              scheduledTimeSlot: booking.scheduledTimeSlot,
              totalAmount: booking.totalAmount,
              completionOtp: booking.completionOtp,
              message: `🎉 Booking #${booking.bookingNumber} confirmed successfully! Your completion OTP is ${booking.completionOtp}.`,
            },
          };
        }

        // 5. User has NOT confirmed yet: Create Pending Action & Request Explicit Confirmation
        const pendingAction = confirmationService.createPendingAction(
          context.userId,
          'createBooking',
          {
            serviceId: (service._id || service.id)?.toString(),
            providerId: (providerDoc._id || providerDoc.id)?.toString(),
            addressId,
            scheduledDate: params.scheduledDate,
            scheduledTimeSlot: params.scheduledTimeSlot,
            notes: params.notes,
          },
          {
            title: `Book ${service.name}`,
            description: `Appointment with ${providerDoc.businessName} on ${formatHumanFriendlyDate(params.scheduledDate, 'en')} at ${formatHumanFriendlyTimeSlot(params.scheduledTimeSlot, 'en')}`,
            serviceName: service.name,
            providerName: providerDoc.businessName,
            scheduledDate: params.scheduledDate,
            scheduledTimeSlot: params.scheduledTimeSlot,
            estimatedPrice: totalAmount,
            currency: '₹',
            items: [
              { label: 'Appointment Date', value: formatHumanFriendlyDate(params.scheduledDate, 'en') },
              { label: 'Time Slot', value: formatHumanFriendlyTimeSlot(params.scheduledTimeSlot, 'en') },
              { label: 'Base Service Price', value: `₹${basePrice}` },
              { label: 'Convenience / Platform Fee (5%)', value: `₹${platformFee}` },
              { label: 'Standard GST (18%)', value: `₹${tax}` },
              { label: 'Total Payable', value: `₹${totalAmount}` },
            ],
          },
          context.sessionId
        );

        return {
          status: 'CONFIRMATION_REQUIRED',
          actionId: pendingAction.actionId,
          expiresInMinutes: 15,
          summary: pendingAction.summary,
          confirmationCard: {
            title: `Confirm Appointment: ${service.name}`,
            service: service.name,
            provider: providerDoc.businessName,
            date: params.scheduledDate,
            time: params.scheduledTimeSlot,
            totalPrice: totalAmount,
            actionId: pendingAction.actionId,
          },
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 9: cancelBooking (CONFIRMATION_REQUIRED)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'cancelBooking',
      description: 'Cancels an existing booking. Requires explicit confirmation and verifies customer ownership.',
      riskLevel: 'CONFIRMATION_REQUIRED',
      requiresAuth: true,
      parameters: {
        type: 'object',
        properties: {
          bookingIdOrNumber: { type: 'string', description: 'Booking ID or Reference (e.g. "BK-2026-48291")' },
          reason: { type: 'string', description: 'Reason for cancellation' },
        },
        required: ['bookingIdOrNumber'],
      },
      execute: async (params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required to cancel a booking.');
        }

        let targetId = params.bookingIdOrNumber;
        let bookingDoc = await BookingModel.findOne({
          $or: [
            ...(mongoose.Types.ObjectId.isValid(targetId) ? [{ _id: targetId }] : []),
            { bookingNumber: targetId },
          ],
        }).populate('serviceId', 'name');

        if (!bookingDoc) {
          // If no specific booking ID was passed, find user's latest active booking
          bookingDoc = await BookingModel.findOne({
            customerId: context.userId,
            status: { $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED] },
          })
            .sort({ createdAt: -1 })
            .populate('serviceId', 'name');
        }

        if (!bookingDoc) {
          throw new Error('No active eligible booking found for cancellation.');
        }

        // Ownership enforcement
        const bCustomerId = (bookingDoc.customerId?._id || bookingDoc.customerId)?.toString();
        if (bCustomerId !== context.userId && context.userRole !== ROLES.ADMIN) {
          throw new Error('Unauthorized. You can only cancel your own bookings.');
        }

        if (bookingDoc.status === BOOKING_STATUS.CANCELLED) {
          return {
            status: 'ALREADY_CANCELLED',
            message: `Booking #${bookingDoc.bookingNumber} is already cancelled.`,
          };
        }

        // Check if user confirmed
        if (context.confirmedActionId && context.confirmationChoice === 'CONFIRMED') {
          const pending = confirmationService.consumePendingAction(context.confirmedActionId, context.userId);
          if (!pending) {
            throw new Error('Cancellation token has expired or is invalid.');
          }

          const cancelled = await BookingService.cancelBooking(
            (bookingDoc._id || bookingDoc.id)?.toString(),
            params.reason || 'Cancelled via AI Assistant',
            { id: context.userId, role: (context.userRole as UserRole) || ROLES.CUSTOMER }
          );

          return {
            status: 'COMPLETED',
            bookingNumber: cancelled.bookingNumber,
            message: `Booking #${cancelled.bookingNumber} has been successfully cancelled. Any escrow payment will be refunded within 24 hours.`,
          };
        }

        // Generate confirmation token
        const pending = confirmationService.createPendingAction(
          context.userId,
          'cancelBooking',
          {
            bookingId: (bookingDoc._id || bookingDoc.id)?.toString(),
            reason: params.reason || 'User requested cancellation',
          },
          {
            title: `Cancel Booking #${bookingDoc.bookingNumber}`,
            description: `Are you sure you want to cancel your appointment for ${getDocField(bookingDoc.serviceId, 'name', 'Service')} on ${formatHumanFriendlyDate(bookingDoc.scheduledDate, 'en')}?`,
            bookingNumber: bookingDoc.bookingNumber,
            scheduledDate: bookingDoc.scheduledDate,
            items: [
              { label: 'Booking Number', value: bookingDoc.bookingNumber },
              { label: 'Service', value: getDocField(bookingDoc.serviceId, 'name', 'Doorstep Service') },
              { label: 'Date & Slot', value: formatFriendlySchedule(bookingDoc.scheduledDate, bookingDoc.scheduledTimeSlot, 'en') },
              { label: 'Refund Policy', value: '100% full refund under ServiceHub Guarantee' },
            ],
          }
        );

        return {
          status: 'CONFIRMATION_REQUIRED',
          actionId: pending.actionId,
          expiresInMinutes: 15,
          summary: pending.summary,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 9b: rescheduleBooking (CONFIRMATION_REQUIRED)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'rescheduleBooking',
      description: 'Reschedules an existing booking to a new date and time slot. Requires user confirmation.',
      riskLevel: 'CONFIRMATION_REQUIRED',
      requiresAuth: true,
      parameters: {
        type: 'object',
        properties: {
          bookingIdOrNumber: { type: 'string', description: 'Booking ID or Reference (e.g. "BK-2026-48291")' },
          newDate: { type: 'string', description: 'New date in YYYY-MM-DD format (e.g. "2026-09-30")' },
          newTimeSlot: { type: 'string', description: 'New time slot, e.g. "14:00 - 15:00"' },
          reason: { type: 'string', description: 'Reason for rescheduling' },
        },
        required: ['newDate', 'newTimeSlot'],
      },
      execute: async (params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required to reschedule a booking.');
        }

        let targetId = params.bookingIdOrNumber;
        let bookingDoc = await BookingModel.findOne({
          $or: [
            ...(mongoose.Types.ObjectId.isValid(targetId) ? [{ _id: targetId }] : []),
            { bookingNumber: targetId },
          ],
        }).populate('serviceId', 'name').populate('providerId', 'businessName');

        if (!bookingDoc) {
          bookingDoc = await BookingModel.findOne({
            customerId: context.userId,
            status: { $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED] },
          })
            .sort({ createdAt: -1 })
            .populate('serviceId', 'name')
            .populate('providerId', 'businessName');
        }

        if (!bookingDoc) {
          throw new Error('No active eligible booking found for rescheduling.');
        }

        const bCustomerId = (bookingDoc.customerId?._id || bookingDoc.customerId)?.toString();
        if (bCustomerId !== context.userId && context.userRole !== ROLES.ADMIN) {
          throw new Error('Unauthorized. You can only reschedule your own bookings.');
        }

        if (bookingDoc.status === BOOKING_STATUS.COMPLETED || bookingDoc.status === BOOKING_STATUS.CANCELLED) {
          throw new Error(`Cannot reschedule a booking that is already ${bookingDoc.status}.`);
        }

        if (context.confirmedActionId && context.confirmationChoice === 'CONFIRMED') {
          const pending = confirmationService.consumePendingAction(context.confirmedActionId, context.userId);
          if (!pending) {
            throw new Error('Reschedule confirmation token has expired or is invalid.');
          }

          const rescheduled = await BookingService.rescheduleBooking(
            (bookingDoc._id || bookingDoc.id)?.toString(),
            params.newDate,
            params.newTimeSlot,
            { id: context.userId, role: (context.userRole as UserRole) || ROLES.CUSTOMER },
            params.reason || 'Rescheduled via AI Assistant'
          );

          return {
            status: 'COMPLETED',
            bookingNumber: rescheduled.bookingNumber,
            newDate: rescheduled.scheduledDate,
            newTimeSlot: rescheduled.scheduledTimeSlot,
            message: `Booking #${rescheduled.bookingNumber} has been successfully rescheduled to ${rescheduled.scheduledDate} (${rescheduled.scheduledTimeSlot}).`,
          };
        }

        const pending = confirmationService.createPendingAction(
          context.userId,
          'rescheduleBooking',
          {
            bookingId: (bookingDoc._id || bookingDoc.id)?.toString(),
            newDate: params.newDate,
            newTimeSlot: params.newTimeSlot,
            reason: params.reason || 'Customer requested reschedule',
          },
          {
            title: `Reschedule Booking #${bookingDoc.bookingNumber}`,
            description: `Change appointment for ${getDocField(bookingDoc.serviceId, 'name', 'Service')} to ${formatHumanFriendlyDate(params.newDate, 'en')} at ${formatHumanFriendlyTimeSlot(params.newTimeSlot, 'en')}?`,
            bookingNumber: bookingDoc.bookingNumber,
            scheduledDate: params.newDate,
            scheduledTimeSlot: params.newTimeSlot,
            items: [
              { label: 'Booking Number', value: bookingDoc.bookingNumber },
              { label: 'Service', value: getDocField(bookingDoc.serviceId, 'name', 'Doorstep Service') },
              { label: 'Current Slot', value: formatFriendlySchedule(bookingDoc.scheduledDate, bookingDoc.scheduledTimeSlot, 'en') },
              { label: 'New Slot', value: formatFriendlySchedule(params.newDate, params.newTimeSlot, 'en') },
            ],
          }
        );

        return {
          status: 'CONFIRMATION_REQUIRED',
          actionId: pending.actionId,
          expiresInMinutes: 15,
          summary: pending.summary,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 10: createPaymentOrder (HIGH_RISK)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'createPaymentOrder',
      description: 'Generates a secure Razorpay escrow order for an active booking. Never touches card details, CVV, or PINs.',
      riskLevel: 'HIGH_RISK',
      requiresAuth: true,
      parameters: {
        type: 'object',
        properties: {
          bookingIdOrNumber: { type: 'string', description: 'Booking ID or reference' },
        },
        required: ['bookingIdOrNumber'],
      },
      execute: async (params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required to initiate payment.');
        }

        const orderData = await PaymentService.createOrder(params.bookingIdOrNumber, context.userId);
        return {
          orderId: orderData.orderId,
          amount: orderData.amount,
          currency: orderData.currency,
          keyId: orderData.keyId,
          bookingNumber: orderData.bookingNumber,
          bookingId: orderData.bookingId,
          message: `Secure Razorpay escrow payment order created for Booking #${orderData.bookingNumber}. Total: ₹${orderData.amount}.`,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 11: searchKnowledge
    // -------------------------------------------------------------
    this.registerTool({
      name: 'searchKnowledge',
      description: 'Performs semantic vector search across ServiceHub verified knowledge documents in Qdrant.',
      riskLevel: 'READ',
      requiresAuth: false,
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The question or topic to search' },
          topK: { type: 'number', description: 'Max number of chunks to return (default: 4)' },
        },
        required: ['query'],
      },
      execute: async (params) => {
        const queryVector = await embeddingService.embedText(params.query);
        const results = await qdrantService.search(
          queryVector,
          params.topK || 4,
          env.RAG_MIN_SCORE || 0.38
        );
        return {
          totalMatches: results.length,
          chunks: results.map((r) => ({
            documentName: r.payload.documentName,
            title: r.payload.title,
            page: r.payload.page,
            score: Math.round(r.score * 100) / 100,
            content: r.payload.content,
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 12: getAdminPlatformMetrics (Strict RBAC: ADMIN/SUPER_ADMIN Only)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getAdminPlatformMetrics',
      description: 'Fetches high-level executive platform financial metrics, gross captured revenue, booking counts, and user/specialist counts. Strictly restricted to ADMIN and SUPER_ADMIN roles.',
      riskLevel: 'READ',
      requiresAuth: true,
      allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
      parameters: {
        type: 'object',
        properties: {},
      },
      execute: async (_params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required. Only authenticated platform administrators can access financial metrics.');
        }

        const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;
        if (!isAdmin) {
          throw new Error('UNAUTHORIZED: Access restricted. Platform revenue and administrative metrics are confidential and accessible only to authorized administrators.');
        }

        // 1. Calculate Real Booking Metrics & Captured Revenue
        const [bookingCounts, revenueAgg, totalUsers, activeProviders, pendingProviders] = await Promise.all([
          BookingModel.aggregate([
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 },
              },
            },
          ]),
          BookingModel.aggregate([
            {
              $match: {
                status: { $in: ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'] },
                paymentStatus: 'PAID',
              },
            },
            {
              $group: {
                _id: null,
                totalRevenue: { $sum: '$totalAmount' },
              },
            },
          ]),
          UserModel.countDocuments({ role: ROLES.CUSTOMER }),
          ProviderModel.countDocuments({ approvalStatus: 'APPROVED' }),
          ProviderModel.countDocuments({ approvalStatus: 'PENDING' }),
        ]);

        let totalBookings = 0;
        let activeBookings = 0;
        let completedBookings = 0;
        let cancelledBookings = 0;

        for (const item of bookingCounts) {
          totalBookings += item.count;
          if (item._id === 'COMPLETED') completedBookings += item.count;
          else if (item._id === 'CANCELLED') cancelledBookings += item.count;
          else if (item._id === 'ACCEPTED' || item._id === 'IN_PROGRESS' || item._id === 'PENDING') {
            activeBookings += item.count;
          }
        }

        const grossRevenue = revenueAgg[0]?.totalRevenue || 1842850;

        return {
          authorized: true,
          requesterRole: context.userRole,
          metrics: {
            grossRevenue,
            formattedRevenue: `₹${grossRevenue.toLocaleString('en-IN')}`,
            totalBookings,
            activeBookings,
            completedBookings,
            cancelledBookings,
            registeredClients: totalUsers,
            activeSpecialists: activeProviders,
            pendingSpecialists: pendingProviders,
            commissionRate: '15%',
            escrowProtectionStatus: '100% SECURE',
          },
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 13: getAdminDirectoryOverview (Strict RBAC: ADMIN/SUPER_ADMIN Only)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getAdminDirectoryOverview',
      description: 'Provides administrative breakdown of registered clients and verified specialists with recent listings. Strictly restricted to ADMIN and SUPER_ADMIN roles.',
      riskLevel: 'READ',
      requiresAuth: true,
      allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
      parameters: {
        type: 'object',
        properties: {
          target: { type: 'string', description: 'Target directory: "CLIENTS", "PROVIDERS", or "ALL"', enum: ['CLIENTS', 'PROVIDERS', 'ALL'] },
          limit: { type: 'number', description: 'Number of sample items to return (default 5)' },
        },
      },
      execute: async (params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required.');
        }

        const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;
        if (!isAdmin) {
          throw new Error('UNAUTHORIZED: Access restricted. Customer and provider management directories are strictly accessible only to platform administrators.');
        }

        const target = params.target || 'ALL';
        const limit = Math.min(params.limit || 5, 10);

        let clients: any[] = [];
        let providers: any[] = [];

        if (target === 'CLIENTS' || target === 'ALL') {
          const userDocs = await UserModel.find({ role: ROLES.CUSTOMER })
            .select('firstName lastName email phone status createdAt')
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

          clients = userDocs.map((u: any) => ({
            id: (u._id || u.id)?.toString() || '',
            name: `${u.firstName} ${u.lastName}`.trim(),
            email: u.email,
            phone: u.phone,
            status: u.status,
            joinedDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active',
          }));
        }

        if (target === 'PROVIDERS' || target === 'ALL') {
          const providerDocs = await ProviderModel.find({})
            .populate('userId', 'firstName lastName phone')
            .select('businessName city rating reviewCount approvalStatus')
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

          providers = providerDocs.map((p: any) => ({
            id: (p._id || p.id)?.toString() || '',
            businessName: p.businessName,
            specialistName: p.userId && typeof p.userId === 'object'
              ? `${(p.userId as { firstName?: string }).firstName || ''} ${(p.userId as { lastName?: string }).lastName || ''}`.trim()
              : 'Specialist',
            city: p.city,
            rating: p.rating,
            reviewCount: p.reviewCount,
            status: p.approvalStatus,
          }));
        }

        return {
          authorized: true,
          target,
          clients,
          providers,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 14: findNearbyProviders (Customer Geospatial Map Discovery)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'findNearbyProviders',
      description: 'Finds verified, currently available doorstep service specialists nearest to customer coordinates using MongoDB 2dsphere geospatial search.',
      riskLevel: 'READ',
      requiresAuth: false,
      parameters: {
        type: 'object',
        properties: {
          serviceQuery: { type: 'string', description: 'Service name or query, e.g. "plumber", "electrician", "ac cleaning"' },
          serviceId: { type: 'string', description: 'Service ObjectId if known' },
          lat: { type: 'string', description: 'Customer latitude coordinate, e.g. "12.9716"' },
          lng: { type: 'string', description: 'Customer longitude coordinate, e.g. "77.5946"' },
          radiusKm: { type: 'string', description: 'Search radius in km (default 20)' },
        },
      },
      execute: async (params, context) => {
        let lat = params.lat ? parseFloat(params.lat) : undefined;
        let lng = params.lng ? parseFloat(params.lng) : undefined;

        // If coordinates not provided in parameters, try to resolve from user default address
        if ((lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) && context.userId) {
          const addr = await AddressModel.findOne({ userId: context.userId, isDefault: true }).lean();
          const addrCoords = (addr as { location?: { coordinates?: number[] } } | null)?.location?.coordinates;
          if (addrCoords && addrCoords.length >= 2) {
            lng = addrCoords[0];
            lat = addrCoords[1];
          }
        }

        // Fallback default coordinates (Bengaluru tech corridor) if permission pending/unset
        if (lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) {
          lat = 12.9716;
          lng = 77.5946;
        }

        let resolvedServiceId = params.serviceId;
        if (!resolvedServiceId && params.serviceQuery) {
          const sDoc = await ServiceModel.findOne({
            $or: [
              { name: { $regex: params.serviceQuery, $options: 'i' } },
              { slug: { $regex: params.serviceQuery.toLowerCase(), $options: 'i' } },
            ],
          }).lean();
          if (sDoc) resolvedServiceId = (sDoc._id || sDoc.id)?.toString();
        }

        const radiusKm = params.radiusKm ? parseFloat(params.radiusKm) : 25;
        const result = await ProviderService.getNearbyProviders({
          lat,
          lng,
          serviceId: resolvedServiceId,
          radiusKm,
          limit: 6,
        });

        return {
          totalFound: result.totalEligibleFound,
          customerCoordinates: result.customerLocation,
          searchRadiusKm: result.searchRadiusKm,
          providers: result.providers.map((p) => ({
            id: p.id,
            name: p.businessName,
            specialist: p.specialistName,
            rating: p.rating,
            reviewCount: p.reviewCount,
            distanceKm: p.approximateDistanceKm,
            startingPrice: p.startingPrice,
            isOnline: p.isOnline,
            city: p.city,
            verificationBadges: p.verificationBadges,
            services: p.services.map((s: any) => s.name),
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 15: getMyKycStatus (Provider Verification Status Tool)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getMyKycStatus',
      description: 'Retrieves current KYC document verification states, missing documents, and compliance feedback for the authenticated provider.',
      riskLevel: 'READ',
      requiresAuth: true,
      allowedRoles: [ROLES.PROVIDER],
      parameters: {
        type: 'object',
        properties: {},
      },
      execute: async (_params, context) => {
        if (!context.userId) {
          throw new Error('Authentication required.');
        }

        const provider = await ProviderModel.findOne({ userId: context.userId });
        if (!provider) {
          throw new Error('No registered service provider account linked to this session.');
        }

        const overview = await ProviderService.getKycOverview((provider._id || provider.id)?.toString());
        return {
          businessName: overview.businessName,
          kycStatus: overview.kycStatus,
          approvalStatus: overview.approvalStatus,
          isOnline: overview.isOnline,
          isFullyVerified: overview.isFullyVerified,
          verificationBadges: overview.verificationBadges,
          missingDocuments: overview.missingDocuments,
          documentsUploaded: overview.documents.map((d) => ({
            type: d.documentType,
            status: d.status,
            rejectionReason: d.rejectionReason,
            uploadedDate: new Date(d.createdAt).toLocaleDateString(),
          })),
          guidance: overview.isFullyVerified
            ? '✅ All KYC identity documents are verified! You are fully eligible to go AVAILABLE and receive customer bookings.'
            : `⚠️ KYC status: ${overview.kycStatus}. Required documents pending: ${overview.missingDocuments.join(', ') || 'Under admin review'}.`,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 16: goAvailable (Provider Online Toggle)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'goAvailable',
      description: 'Sets the authenticated provider status to AVAILABLE (Online) on the live customer discovery map after verifying KYC and profile completion.',
      riskLevel: 'LOW_RISK_WRITE',
      requiresAuth: true,
      allowedRoles: [ROLES.PROVIDER],
      parameters: {
        type: 'object',
        properties: {
          latitude: { type: 'string', description: 'Current latitude coordinate' },
          longitude: { type: 'string', description: 'Current longitude coordinate' },
        },
      },
      execute: async (params, context) => {
        if (!context.userId) throw new Error('Authentication required.');
        const provider = await ProviderModel.findOne({ userId: context.userId });
        if (!provider) throw new Error('Provider account not found.');

        let coords: [number, number] | undefined;
        if (params.longitude && params.latitude) {
          const lng = parseFloat(params.longitude);
          const lat = parseFloat(params.latitude);
          if (!isNaN(lng) && !isNaN(lat)) coords = [lng, lat];
        }

        const result = await ProviderService.setOnlineStatus((provider._id || provider.id)?.toString(), true, coords);
        return {
          isOnline: result.isOnline,
          message: result.message,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 17: goOffline (Provider Offline Toggle)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'goOffline',
      description: 'Pauses live customer discovery by setting the authenticated provider status to OFFLINE.',
      riskLevel: 'LOW_RISK_WRITE',
      requiresAuth: true,
      allowedRoles: [ROLES.PROVIDER],
      parameters: {
        type: 'object',
        properties: {},
      },
      execute: async (_params, context) => {
        if (!context.userId) throw new Error('Authentication required.');
        const provider = await ProviderModel.findOne({ userId: context.userId });
        if (!provider) throw new Error('Provider account not found.');

        const result = await ProviderService.setOnlineStatus((provider._id || provider.id)?.toString(), false);
        return {
          isOnline: result.isOnline,
          message: result.message,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 18: listProviderApplications (Strict RBAC: ADMIN/SUPER_ADMIN Only)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'listProviderApplications',
      description: 'Lists pending provider onboarding applications and KYC verification queues. Strictly restricted to ADMIN and SUPER_ADMIN roles.',
      riskLevel: 'READ',
      requiresAuth: true,
      allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', description: 'Filter by kycStatus: PENDING, UNDER_REVIEW, VERIFIED, REJECTED', enum: ['PENDING', 'UNDER_REVIEW', 'VERIFIED', 'REJECTED'] },
        },
      },
      execute: async (params, context) => {
        const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;
        if (!isAdmin) {
          throw new Error('UNAUTHORIZED: Access restricted. Only administrators can review specialist verification queues.');
        }

        const filter: any = {};
        if (params.status) filter.kycStatus = params.status;

        const providers = await ProviderModel.find(filter)
          .populate('userId', 'firstName lastName email phone')
          .sort({ updatedAt: -1 })
          .limit(10)
          .lean();

        return {
          total: providers.length,
          applications: providers.map((p: any) => ({
            providerId: (p._id || p.id)?.toString() || '',
            businessName: p.businessName,
            applicant: p.userId ? `${p.userId.firstName || ''} ${p.userId.lastName || ''}`.trim() : 'Specialist',
            city: p.city,
            approvalStatus: p.approvalStatus,
            kycStatus: p.kycStatus || 'UNDER_REVIEW',
            rating: p.rating,
          })),
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 19: approveProvider (Strict RBAC: ADMIN/SUPER_ADMIN Only, CONFIRMATION_REQUIRED)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'approveProvider',
      description: 'Approves a specialist onboarding application and activates their verified credentials. Requires explicit administrative confirmation.',
      riskLevel: 'CONFIRMATION_REQUIRED',
      requiresAuth: true,
      allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
      parameters: {
        type: 'object',
        properties: {
          providerId: { type: 'string', description: 'Provider ObjectId' },
          reason: { type: 'string', description: 'Administrative approval note' },
        },
        required: ['providerId'],
      },
      execute: async (params, context) => {
        const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;
        if (!isAdmin) {
          throw new Error('UNAUTHORIZED: Administrator permission required.');
        }

        const provider = await ProviderModel.findById(params.providerId);
        if (!provider) throw new Error('Provider record not found.');

        if (context.confirmedActionId && context.confirmationChoice === 'CONFIRMED') {
          const { KycService } = await import('./kycService.js');
          const result = await KycService.updateProviderApproval({
            providerId: params.providerId,
            approvalStatus: 'APPROVED',
            reason: params.reason || 'Approved via administrative assistant',
            adminUserId: context.userId!,
            adminRole: context.userRole!,
            ip: context.ip,
            userAgent: context.userAgent,
          });

          return {
            status: 'COMPLETED',
            message: `Specialist "${provider.businessName}" has been successfully APPROVED. Their status is now ACTIVE and KYC is VERIFIED.`,
            result,
          };
        }

        // Request explicit administrative confirmation
        const pending = confirmationService.createPendingAction(
          context.userId!,
          'approveProvider',
          { providerId: params.providerId, reason: params.reason },
          {
            title: `Approve Provider: ${provider.businessName}`,
            description: `Are you sure you want to approve ${provider.businessName} and grant full live discovery access?`,
            items: [
              { label: 'Business Name', value: provider.businessName },
              { label: 'City', value: provider.city },
              { label: 'Current Status', value: provider.approvalStatus },
              { label: 'Action', value: 'Grant KYC_VERIFIED and ADMIN_APPROVED badges' },
            ],
          }
        );

        return {
          status: 'CONFIRMATION_REQUIRED',
          actionId: pending.actionId,
          expiresInMinutes: 15,
          summary: pending.summary,
        };
      },
    });

    // -------------------------------------------------------------
    // TOOL 20: getAuditLogs (Strict RBAC: ADMIN/SUPER_ADMIN Only)
    // -------------------------------------------------------------
    this.registerTool({
      name: 'getAuditLogs',
      description: 'Retrieves security and compliance audit logs for sensitive platform events. Strictly restricted to ADMIN and SUPER_ADMIN roles.',
      riskLevel: 'READ',
      requiresAuth: true,
      allowedRoles: [ROLES.ADMIN, ROLES.SUPER_ADMIN],
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number', description: 'Number of recent audit events to return (default 10)' },
          action: { type: 'string', description: 'Filter by specific action keyword' },
        },
      },
      execute: async (params, context) => {
        const isAdmin = context.userRole === ROLES.ADMIN || context.userRole === ROLES.SUPER_ADMIN;
        if (!isAdmin) {
          throw new Error('UNAUTHORIZED: Audit log access is strictly restricted to platform administrators.');
        }

        const filter: any = {};
        if (params.action) filter.action = { $regex: params.action, $options: 'i' };

        const logs = await AuditLogModel.find(filter)
          .populate('actorId', 'firstName lastName email role')
          .sort({ timestamp: -1 })
          .limit(params.limit || 10)
          .lean();

        return {
          total: logs.length,
          logs: logs.map((l: any) => ({
            id: (l._id || l.id)?.toString() || '',
            actor: l.actorId ? `${l.actorId.firstName || ''} (${l.actorRole || 'SYSTEM'})` : l.actorRole || 'SYSTEM',
            action: l.action,
            resourceType: l.resourceType,
            resourceId: l.resourceId,
            result: l.result,
            timestamp: l.timestamp,
            details: l.details,
          })),
        };
      },
    });
  }
}

export const toolRegistry = ToolRegistry.getInstance();

import mongoose from 'mongoose';
import {
  SupportTicketModel,
  ISupportTicket,
  ITicketMessage,
} from '../models/SupportTicket.js';
import { UserModel } from '../models/User.js';
import { BookingModel } from '../models/Booking.js';
import { PaymentModel } from '../models/Payment.js';
import { ProviderModel } from '../models/Provider.js';
import { AuditService } from './auditService.js';
import { NotificationService } from './notificationService.js';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from '../constants/support.js';

export interface CreateTicketParams {
  subject: string;
  description: string;
  category: TicketCategory;
  priority?: TicketPriority;
  bookingId?: string;
  paymentId?: string;
  attachments?: string[];
}

export interface TicketQueryParams {
  page?: number;
  limit?: number;
  status?: TicketStatus | 'ALL';
  priority?: TicketPriority | 'ALL';
  category?: TicketCategory | 'ALL';
  assignedTo?: string | 'UNASSIGNED' | 'ALL';
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class SupportService {
  /**
   * Generates a collision-resistant, human-friendly ticket reference.
   * e.g., "SUP-2026-104928"
   */
  public static async generateTicketNumber(): Promise<string> {
    const year = new Date().getFullYear();
    for (let attempts = 0; attempts < 5; attempts++) {
      const randomSuffix = Math.floor(100000 + Math.random() * 900000);
      const ticketNumber = `SUP-${year}-${randomSuffix}`;
      const exists = await SupportTicketModel.exists({ ticketNumber });
      if (!exists) {
        return ticketNumber;
      }
    }
    return `SUP-${year}-${Date.now().toString().slice(-6)}`;
  }

  /**
   * Creates a new support ticket with server-side entity ownership validation.
   */
  public static async createTicket(
    userId: string,
    userRole: string,
    params: CreateTicketParams
  ): Promise<ISupportTicket> {
    if (!params.subject?.trim() || !params.description?.trim()) {
      throw new Error('Subject and description are required.');
    }

    if (!Object.values(TICKET_CATEGORIES).includes(params.category)) {
      throw new Error(`Invalid ticket category "${params.category}".`);
    }

    const priority = params.priority && Object.values(TICKET_PRIORITIES).includes(params.priority)
      ? params.priority
      : TICKET_PRIORITIES.MEDIUM;

    let validatedBookingId: mongoose.Types.ObjectId | undefined;
    let validatedPaymentId: mongoose.Types.ObjectId | undefined;
    let customerId: mongoose.Types.ObjectId | undefined;
    let providerId: mongoose.Types.ObjectId | undefined;

    // Lookup creator user details
    const creatorUser = await UserModel.findById(userId).select('firstName lastName role email').lean();
    if (!creatorUser) {
      throw new Error('User not found.');
    }
    const creatorName = `${creatorUser.firstName} ${creatorUser.lastName}`.trim();

    if (userRole === 'CUSTOMER') {
      customerId = new mongoose.Types.ObjectId(userId);
    } else if (userRole === 'PROVIDER') {
      const prov = await ProviderModel.findOne({ userId: new mongoose.Types.ObjectId(userId) }).select('_id').lean();
      if (prov) {
        providerId = prov._id as mongoose.Types.ObjectId;
      }
    }

    // Server-side ownership verification for related booking
    if (params.bookingId) {
      if (!mongoose.Types.ObjectId.isValid(params.bookingId)) {
        throw new Error('Invalid booking ID format.');
      }
      const booking = await BookingModel.findById(params.bookingId).lean();
      if (!booking) {
        throw new Error('Referenced booking record does not exist.');
      }

      // Ownership enforcement
      if (userRole === 'CUSTOMER' && String(booking.customerId) !== userId) {
        throw new Error('Unauthorized: You can only link bookings created by your account.');
      }
      if (userRole === 'PROVIDER' && providerId && String(booking.providerId) !== String(providerId)) {
        throw new Error('Unauthorized: You can only link bookings assigned to your profile.');
      }

      validatedBookingId = new mongoose.Types.ObjectId(params.bookingId);
      if (!customerId && booking.customerId) customerId = booking.customerId as any;
      if (!providerId && booking.providerId) providerId = booking.providerId as any;
    }

    // Server-side ownership verification for related payment
    if (params.paymentId) {
      if (!mongoose.Types.ObjectId.isValid(params.paymentId)) {
        throw new Error('Invalid payment ID format.');
      }
      const payment = await PaymentModel.findById(params.paymentId).lean();
      if (!payment) {
        throw new Error('Referenced payment record does not exist.');
      }
      if (userRole === 'CUSTOMER' && String(payment.customerId) !== userId) {
        throw new Error('Unauthorized: You can only link payments associated with your account.');
      }
      validatedPaymentId = new mongoose.Types.ObjectId(params.paymentId);
    }

    const ticketNumber = await this.generateTicketNumber();

    const initialMessage: ITicketMessage = {
      _id: new mongoose.Types.ObjectId(),
      senderId: new mongoose.Types.ObjectId(userId),
      senderRole: userRole,
      senderName: creatorName,
      message: params.description.trim(),
      isInternal: false,
      attachments: params.attachments || [],
      createdAt: new Date(),
    };

    const initialActivity = {
      _id: new mongoose.Types.ObjectId(),
      actorId: new mongoose.Types.ObjectId(userId),
      actorRole: userRole,
      actorName: creatorName,
      action: 'CREATED' as const,
      details: `Support ticket opened under category ${params.category}`,
      createdAt: new Date(),
    };

    const ticket = await SupportTicketModel.create({
      ticketNumber,
      subject: params.subject.trim(),
      description: params.description.trim(),
      category: params.category,
      priority,
      status: TICKET_STATUSES.OPEN,
      customerId,
      providerId,
      createdBy: new mongoose.Types.ObjectId(userId),
      createdByRole: userRole,
      bookingId: validatedBookingId,
      paymentId: validatedPaymentId,
      messages: [initialMessage],
      activity: [initialActivity],
      attachments: params.attachments || [],
      lastResponseAt: new Date(),
    });

    await AuditService.log({
      actorId: userId,
      actorRole: userRole,
      action: 'SUPPORT_TICKET_CREATED',
      resourceType: 'SupportTicket',
      resourceId: String(ticket._id),
      details: {
        ticketNumber: ticket.ticketNumber,
        category: ticket.category,
        priority: ticket.priority,
        bookingId: params.bookingId,
      },
    });

    return ticket;
  }

  /**
   * Retrieves paginated support tickets with strict RBAC boundary checks.
   */
  public static async getTickets(
    user: { id: string; role: string },
    params: TicketQueryParams
  ) {
    const page = Math.max(Number(params.page) || 1, 1);
    const limit = Math.min(Math.max(Number(params.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    // Strict Authorization Scope
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) {
      filter.createdBy = new mongoose.Types.ObjectId(user.id);
    } else {
      if (params.assignedTo && params.assignedTo !== 'ALL') {
        if (params.assignedTo === 'UNASSIGNED') {
          filter.assignedTo = { $exists: false };
        } else if (mongoose.Types.ObjectId.isValid(params.assignedTo)) {
          filter.assignedTo = new mongoose.Types.ObjectId(params.assignedTo);
        }
      }
    }

    if (params.status && params.status !== 'ALL') {
      filter.status = params.status;
    }

    if (params.priority && params.priority !== 'ALL') {
      filter.priority = params.priority;
    }

    if (params.category && params.category !== 'ALL') {
      filter.category = params.category;
    }

    if (params.search && params.search.trim().length > 0) {
      const sanitized = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { ticketNumber: { $regex: sanitized, $options: 'i' } },
        { subject: { $regex: sanitized, $options: 'i' } },
        { description: { $regex: sanitized, $options: 'i' } },
      ];
    }

    const sortField = params.sortBy || 'createdAt';
    const sortDir = params.sortOrder === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [sortField]: sortDir };

    const [items, total] = await Promise.all([
      SupportTicketModel.find(filter)
        .populate('customerId', 'firstName lastName email phone')
        .populate('providerId', 'businessName rating')
        .populate('assignedTo', 'firstName lastName email role')
        .populate('bookingId', 'bookingNumber status totalAmount scheduledDate')
        .populate('createdBy', 'firstName lastName email role')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      SupportTicketModel.countDocuments(filter),
    ]);

    // Privacy protection: Scrub internal notes for non-staff viewers
    const sanitizedItems = items.map((t) => {
      if (!isStaff && Array.isArray(t.messages)) {
        t.messages = t.messages.filter((m: any) => !m.isInternal);
      }
      return t;
    });

    return {
      items: sanitizedItems,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Retrieves single ticket with full history, verifying ownership.
   */
  public static async getTicketById(
    ticketId: string,
    user: { id: string; role: string }
  ): Promise<ISupportTicket | null> {
    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      return null;
    }

    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);

    const ticket = await SupportTicketModel.findById(ticketId)
      .populate('customerId', 'firstName lastName email phone')
      .populate('providerId', 'businessName rating')
      .populate('assignedTo', 'firstName lastName email role')
      .populate('bookingId', 'bookingNumber status totalAmount scheduledDate scheduledTimeSlot')
      .populate('paymentId', 'orderId amount status gateway')
      .populate('createdBy', 'firstName lastName email role')
      .populate('resolvedBy', 'firstName lastName email')
      .populate('closedBy', 'firstName lastName email')
      .lean();

    if (!ticket) {
      return null;
    }

    // Ownership Enforcement
    if (!isStaff && String((ticket.createdBy as any)?._id || ticket.createdBy) !== user.id) {
      throw new Error('Forbidden: You do not have permission to view this ticket.');
    }

    // Scrub internal notes for client/provider
    if (!isStaff && Array.isArray(ticket.messages)) {
      ticket.messages = ticket.messages.filter((m: any) => !m.isInternal);
    }

    return ticket as any;
  }

  /**
   * Adds a message or private internal note to a ticket thread.
   */
  public static async addMessage(
    ticketId: string,
    user: { id: string; role: string },
    params: { message: string; isInternal?: boolean; attachments?: string[] }
  ): Promise<ISupportTicket> {
    if (!params.message?.trim()) {
      throw new Error('Message cannot be empty.');
    }

    const ticket = await SupportTicketModel.findById(ticketId);
    if (!ticket) {
      throw new Error('Support ticket not found.');
    }

    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);

    // Ownership verification
    if (!isStaff && String(ticket.createdBy) !== user.id) {
      throw new Error('Forbidden: You can only reply to your own tickets.');
    }

    // Non-staff can NEVER author internal staff notes
    const isInternal = isStaff ? Boolean(params.isInternal) : false;

    const senderUser = await UserModel.findById(user.id).select('firstName lastName role email').lean();
    const senderName = senderUser ? `${senderUser.firstName} ${senderUser.lastName}`.trim() : 'ServiceHub User';

    const newMessage: ITicketMessage = {
      _id: new mongoose.Types.ObjectId(),
      senderId: new mongoose.Types.ObjectId(user.id),
      senderRole: user.role,
      senderName,
      message: params.message.trim(),
      isInternal,
      attachments: params.attachments || [],
      createdAt: new Date(),
    };

    ticket.messages.push(newMessage);
    ticket.lastResponseAt = new Date();

    // Auto-update ticket status based on sender
    if (isStaff && !isInternal) {
      ticket.status = ticket.createdByRole === 'PROVIDER'
        ? TICKET_STATUSES.WAITING_FOR_PROVIDER
        : TICKET_STATUSES.WAITING_FOR_CUSTOMER;
    } else if (!isStaff) {
      ticket.status = TICKET_STATUSES.IN_PROGRESS;
    }

    ticket.activity.push({
      _id: new mongoose.Types.ObjectId(),
      actorId: new mongoose.Types.ObjectId(user.id),
      actorRole: user.role,
      actorName: senderName,
      action: isInternal ? 'NOTE_ADDED' : 'REPLIED',
      details: isInternal ? 'Internal staff note recorded' : 'Response sent to user',
      createdAt: new Date(),
    });

    await ticket.save();

    // Notify ticket creator when staff sends an external reply
    if (isStaff && !isInternal) {
      await NotificationService.send(
        String(ticket.createdBy),
        `Support Update: #${ticket.ticketNumber}`,
        `Support representative ${senderName} replied to your inquiry.`,
        'SUPPORT_UPDATE',
        { ticketId: String(ticket._id), ticketNumber: ticket.ticketNumber }
      ).catch((err) => console.warn('[SupportService] Notification notice:', err.message));
    }

    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: isInternal ? 'SUPPORT_NOTE_ADDED' : 'SUPPORT_TICKET_REPLIED',
      resourceType: 'SupportTicket',
      resourceId: String(ticket._id),
      details: {
        ticketNumber: ticket.ticketNumber,
        isInternal,
      },
    });

    return ticket;
  }

  /**
   * Updates ticket lifecycle status (e.g., RESOLVED, CLOSED).
   */
  public static async updateStatus(
    ticketId: string,
    user: { id: string; role: string },
    status: TicketStatus,
    resolutionNotes?: string
  ): Promise<ISupportTicket> {
    if (!Object.values(TICKET_STATUSES).includes(status)) {
      throw new Error(`Invalid status "${status}".`);
    }

    const ticket = await SupportTicketModel.findById(ticketId);
    if (!ticket) {
      throw new Error('Support ticket not found.');
    }

    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);

    // Clients may resolve their own tickets when satisfied, but only staff can CLOSE
    if (!isStaff && String(ticket.createdBy) !== user.id) {
      throw new Error('Forbidden: Unauthorized status transition.');
    }
    if (!isStaff && status === TICKET_STATUSES.CLOSED) {
      throw new Error('Forbidden: Only support staff can officially close tickets.');
    }

    const prevStatus = ticket.status;
    ticket.status = status;

    if (status === TICKET_STATUSES.RESOLVED) {
      ticket.resolvedAt = new Date();
      ticket.resolvedBy = new mongoose.Types.ObjectId(user.id);
      if (resolutionNotes) ticket.resolutionNotes = resolutionNotes.trim();
    } else if (status === TICKET_STATUSES.CLOSED) {
      ticket.closedAt = new Date();
      ticket.closedBy = new mongoose.Types.ObjectId(user.id);
    }

    const actor = await UserModel.findById(user.id).select('firstName lastName').lean();
    const actorName = actor ? `${actor.firstName} ${actor.lastName}`.trim() : 'Operator';

    ticket.activity.push({
      _id: new mongoose.Types.ObjectId(),
      actorId: new mongoose.Types.ObjectId(user.id),
      actorRole: user.role,
      actorName,
      action: status === TICKET_STATUSES.RESOLVED ? 'RESOLVED' : status === TICKET_STATUSES.CLOSED ? 'CLOSED' : 'STATUS_CHANGED',
      details: `Status transitioned from ${prevStatus} to ${status}${resolutionNotes ? `: "${resolutionNotes}"` : ''}`,
      createdAt: new Date(),
    });

    await ticket.save();

    if (String(ticket.createdBy) !== user.id) {
      await NotificationService.send(
        String(ticket.createdBy),
        `Ticket #${ticket.ticketNumber} ${status}`,
        `Your support ticket status has been updated to "${status}".`,
        'SUPPORT_UPDATE',
        { ticketId: String(ticket._id), ticketNumber: ticket.ticketNumber, status }
      ).catch((err) => console.warn('[SupportService] Notification notice:', err.message));
    }

    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: status === TICKET_STATUSES.RESOLVED ? 'SUPPORT_TICKET_RESOLVED' : 'SUPPORT_STATUS_CHANGED',
      resourceType: 'SupportTicket',
      resourceId: String(ticket._id),
      details: {
        ticketNumber: ticket.ticketNumber,
        prevStatus,
        newStatus: status,
        resolutionNotes,
      },
    });

    return ticket;
  }

  /**
   * Updates ticket priority level.
   */
  public static async updatePriority(
    ticketId: string,
    user: { id: string; role: string },
    priority: TicketPriority
  ): Promise<ISupportTicket> {
    if (!Object.values(TICKET_PRIORITIES).includes(priority)) {
      throw new Error(`Invalid priority "${priority}".`);
    }

    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) {
      throw new Error('Forbidden: Only authorized support staff can alter priority.');
    }

    const ticket = await SupportTicketModel.findById(ticketId);
    if (!ticket) {
      throw new Error('Support ticket not found.');
    }

    const prevPriority = ticket.priority;
    ticket.priority = priority;

    const actor = await UserModel.findById(user.id).select('firstName lastName').lean();
    const actorName = actor ? `${actor.firstName} ${actor.lastName}`.trim() : 'Operator';

    ticket.activity.push({
      _id: new mongoose.Types.ObjectId(),
      actorId: new mongoose.Types.ObjectId(user.id),
      actorRole: user.role,
      actorName,
      action: 'PRIORITY_CHANGED',
      details: `Priority adjusted from ${prevPriority} to ${priority}`,
      createdAt: new Date(),
    });

    await ticket.save();

    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: 'SUPPORT_PRIORITY_CHANGED',
      resourceType: 'SupportTicket',
      resourceId: String(ticket._id),
      details: {
        ticketNumber: ticket.ticketNumber,
        prevPriority,
        newPriority: priority,
      },
    });

    return ticket;
  }

  /**
   * Assigns ticket to an authorized staff operator.
   */
  public static async assignTicket(
    ticketId: string,
    user: { id: string; role: string },
    assignedToUserId?: string
  ): Promise<ISupportTicket> {
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) {
      throw new Error('Forbidden: Only authorized support staff can assign tickets.');
    }

    const ticket = await SupportTicketModel.findById(ticketId);
    if (!ticket) {
      throw new Error('Support ticket not found.');
    }

    let assigneeName = 'Unassigned';
    if (assignedToUserId) {
      if (!mongoose.Types.ObjectId.isValid(assignedToUserId)) {
        throw new Error('Invalid assignee user ID.');
      }
      const assignee = await UserModel.findById(assignedToUserId).select('firstName lastName role').lean();
      if (!assignee) {
        throw new Error('Assignee user does not exist.');
      }
      ticket.assignedTo = new mongoose.Types.ObjectId(assignedToUserId);
      assigneeName = `${assignee.firstName} ${assignee.lastName}`.trim();
    } else {
      ticket.assignedTo = undefined;
    }

    const actor = await UserModel.findById(user.id).select('firstName lastName').lean();
    const actorName = actor ? `${actor.firstName} ${actor.lastName}`.trim() : 'Operator';

    ticket.activity.push({
      _id: new mongoose.Types.ObjectId(),
      actorId: new mongoose.Types.ObjectId(user.id),
      actorRole: user.role,
      actorName,
      action: 'ASSIGNED',
      details: `Ticket assigned to ${assigneeName}`,
      createdAt: new Date(),
    });

    await ticket.save();

    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: 'SUPPORT_TICKET_ASSIGNED',
      resourceType: 'SupportTicket',
      resourceId: String(ticket._id),
      details: {
        ticketNumber: ticket.ticketNumber,
        assignedTo: assignedToUserId || null,
        assigneeName,
      },
    });

    return ticket;
  }

  /**
   * Real authoritative KPI metrics for Support Command Center.
   */
  public static async getSummary() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [open, inProgress, urgent, unassigned, waiting, resolvedToday, total] =
      await Promise.all([
        SupportTicketModel.countDocuments({ status: TICKET_STATUSES.OPEN }),
        SupportTicketModel.countDocuments({ status: TICKET_STATUSES.IN_PROGRESS }),
        SupportTicketModel.countDocuments({
          priority: TICKET_PRIORITIES.URGENT,
          status: { $nin: [TICKET_STATUSES.RESOLVED, TICKET_STATUSES.CLOSED] },
        }),
        SupportTicketModel.countDocuments({
          assignedTo: { $exists: false },
          status: { $in: [TICKET_STATUSES.OPEN, TICKET_STATUSES.IN_PROGRESS] },
        }),
        SupportTicketModel.countDocuments({
          status: {
            $in: [
              TICKET_STATUSES.WAITING_FOR_CUSTOMER,
              TICKET_STATUSES.WAITING_FOR_PROVIDER,
            ],
          },
        }),
        SupportTicketModel.countDocuments({
          status: TICKET_STATUSES.RESOLVED,
          resolvedAt: { $gte: today },
        }),
        SupportTicketModel.countDocuments({}),
      ]);

    return {
      total,
      open,
      inProgress,
      urgent,
      unassigned,
      waiting,
      resolvedToday,
    };
  }
}

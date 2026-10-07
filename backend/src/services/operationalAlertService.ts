import mongoose from 'mongoose';
import {
  OperationalAlertModel,
  IOperationalAlert,
} from '../models/OperationalAlert.js';
import { BookingModel } from '../models/Booking.js';
import { ProviderModel } from '../models/Provider.js';
import { PaymentModel } from '../models/Payment.js';
import { KycDocumentModel } from '../models/KycDocument.js';
import { SupportTicketModel } from '../models/SupportTicket.js';
import { RefundRequestModel } from '../models/RefundRequest.js';
import { AuditService } from './auditService.js';
import {
  SLA_CONFIG,
  ALERT_TYPES,
  ALERT_SEVERITY,
  ALERT_STATUS,
  ENTITY_TYPES,
  AlertType,
  AlertSeverity,
  AlertStatus,
  EntityType,
} from '../constants/sla.js';

export interface AlertQueryParams {
  page?: number;
  limit?: number;
  status?: AlertStatus | 'ALL';
  severity?: AlertSeverity | 'ALL';
  entityType?: EntityType | 'ALL';
  type?: AlertType | 'ALL';
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface OperationalAlertSummary {
  total: number;
  open: number;
  critical: number;
  warning: number;
  info: number;
  acknowledged: number;
  resolvedToday: number;
  slaBreachRate: number; // Real percentage
}

export class OperationalAlertService {
  /**
   * Deterministically evaluates SLA rules across authoritative database models.
   * Emits alerts with deduplication, handles severity escalations, and auto-resolves recovered entities.
   */
  public static async evaluateSlaAlerts(): Promise<{ created: number; updated: number; resolved: number }> {
    let created = 0;
    let updated = 0;
    let resolved = 0;

    const now = new Date();

    // ------------------------------------------------------------------------
    // RULE 1: Booking Acceptance SLA (Warning @ 30m, Critical @ 60m)
    // ------------------------------------------------------------------------
    const warningCutoff = new Date(now.getTime() - SLA_CONFIG.BOOKING_ACCEPTANCE_TIMEOUT_MINS * 60 * 1000);
    const criticalCutoff = new Date(now.getTime() - SLA_CONFIG.BOOKING_ACCEPTANCE_CRITICAL_MINS * 60 * 1000);

    const pendingBookings = await BookingModel.find({
      status: 'PENDING',
      createdAt: { $lt: warningCutoff },
    })
      .populate('serviceId', 'name')
      .populate('customerId', 'name email')
      .populate('providerId', 'businessName')
      .limit(50)
      .lean();

    for (const booking of pendingBookings) {
      const isCritical = new Date(booking.createdAt).getTime() <= criticalCutoff.getTime();
      const severity = isCritical ? ALERT_SEVERITY.CRITICAL : ALERT_SEVERITY.WARNING;
      const ageMins = Math.floor((now.getTime() - new Date(booking.createdAt).getTime()) / (60 * 1000));
      const dedupKey = `${ALERT_TYPES.BOOKING_ACCEPTANCE_BREACH}_${ENTITY_TYPES.BOOKING}_${booking._id}`;

      const existing = await OperationalAlertModel.findOne({
        dedupKey,
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
      });

      if (!existing) {
        await OperationalAlertModel.create({
          type: ALERT_TYPES.BOOKING_ACCEPTANCE_BREACH,
          severity,
          status: ALERT_STATUS.OPEN,
          title: `Booking #${booking.bookingNumber} awaiting provider acceptance`,
          description: `Booking has been pending provider response for ${ageMins} minutes (SLA threshold: ${SLA_CONFIG.BOOKING_ACCEPTANCE_TIMEOUT_MINS}m).`,
          entityType: ENTITY_TYPES.BOOKING,
          entityId: String(booking._id),
          dedupKey,
          bookingId: booking._id,
          providerId: booking.providerId ? (booking.providerId as any)._id || booking.providerId : undefined,
          customerId: booking.customerId ? (booking.customerId as any)._id || booking.customerId : undefined,
          metadata: {
            bookingNumber: booking.bookingNumber,
            serviceName: (booking.serviceId as any)?.name || 'Service',
            elapsedMinutes: ageMins,
            scheduledDate: booking.scheduledDate,
            scheduledTimeSlot: booking.scheduledTimeSlot,
          },
          triggeredAt: now,
        });
        created++;
      } else if (existing.severity !== severity) {
        // Escalate severity if crossed 60m threshold
        existing.severity = severity;
        existing.description = `Booking has been pending provider response for ${ageMins} minutes (Escalated to ${severity}).`;
        if (existing.metadata) {
          existing.metadata.elapsedMinutes = ageMins;
        }
        await existing.save();
        updated++;
      }
    }

    // Auto-resolve booking acceptance alerts whose booking is no longer PENDING
    const openBookingAcceptanceAlerts = await OperationalAlertModel.find({
      type: ALERT_TYPES.BOOKING_ACCEPTANCE_BREACH,
      status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
    });

    for (const alert of openBookingAcceptanceAlerts) {
      if (alert.bookingId) {
        const booking = await BookingModel.findById(alert.bookingId).select('status bookingNumber').lean();
        if (booking && booking.status !== 'PENDING') {
          alert.status = ALERT_STATUS.RESOLVED;
          alert.resolvedAt = now;
          alert.resolutionNotes = `Auto-resolved: Booking #${booking.bookingNumber} transitioned to status "${booking.status}".`;
          await alert.save();
          resolved++;
        }
      }
    }

    // ------------------------------------------------------------------------
    // RULE 2: KYC Compliance Review Overdue (Warning @ 24h, Critical @ 48h)
    // ------------------------------------------------------------------------
    const kycWarningCutoff = new Date(now.getTime() - SLA_CONFIG.KYC_REVIEW_TIMEOUT_HOURS * 60 * 60 * 1000);
    const kycCriticalCutoff = new Date(now.getTime() - SLA_CONFIG.KYC_REVIEW_TIMEOUT_HOURS * 2 * 60 * 60 * 1000);

    const pendingKycDocs = await KycDocumentModel.find({
      status: 'PENDING',
      createdAt: { $lt: kycWarningCutoff },
    })
      .populate('providerId', 'businessName')
      .limit(30)
      .lean();

    for (const doc of pendingKycDocs) {
      const isCritical = new Date(doc.createdAt).getTime() <= kycCriticalCutoff.getTime();
      const severity = isCritical ? ALERT_SEVERITY.CRITICAL : ALERT_SEVERITY.WARNING;
      const ageHours = Math.floor((now.getTime() - new Date(doc.createdAt).getTime()) / (60 * 60 * 1000));
      const dedupKey = `${ALERT_TYPES.KYC_COMPLIANCE_OVERDUE}_${ENTITY_TYPES.KYC}_${doc._id}`;

      const existing = await OperationalAlertModel.findOne({
        dedupKey,
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
      });

      if (!existing) {
        const providerName = (doc.providerId as any)?.businessName || 'Specialist Provider';
        await OperationalAlertModel.create({
          type: ALERT_TYPES.KYC_COMPLIANCE_OVERDUE,
          severity,
          status: ALERT_STATUS.OPEN,
          title: `KYC document review overdue for ${providerName}`,
          description: `${doc.documentType} submitted ${ageHours} hours ago is awaiting operational verification.`,
          entityType: ENTITY_TYPES.KYC,
          entityId: String(doc._id),
          dedupKey,
          providerId: doc.providerId ? (doc.providerId as any)._id || doc.providerId : undefined,
          metadata: {
            documentType: doc.documentType,
            providerName,
            elapsedHours: ageHours,
          },
          triggeredAt: now,
        });
        created++;
      }
    }

    // Auto-resolve KYC alerts if document was verified or rejected
    const openKycAlerts = await OperationalAlertModel.find({
      type: ALERT_TYPES.KYC_COMPLIANCE_OVERDUE,
      status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
    });

    for (const alert of openKycAlerts) {
      const doc = await KycDocumentModel.findById(alert.entityId).select('status').lean();
      if (doc && doc.status !== 'PENDING') {
        alert.status = ALERT_STATUS.RESOLVED;
        alert.resolvedAt = now;
        alert.resolutionNotes = `Auto-resolved: KYC document transitioned to status "${doc.status}".`;
        await alert.save();
        resolved++;
      }
    }

    // ------------------------------------------------------------------------
    // RULE 3: Payment Verification Failures & Stale In-flight Captures
    // ------------------------------------------------------------------------
    const paymentTimeoutCutoff = new Date(
      now.getTime() - SLA_CONFIG.PAYMENT_VERIFICATION_TIMEOUT_MINS * 60 * 1000
    );

    const stalePayments = await PaymentModel.find({
      status: 'FAILED',
      createdAt: { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
    })
      .populate('bookingId', 'bookingNumber')
      .populate('customerId', 'name email')
      .limit(20)
      .lean();

    for (const pay of stalePayments) {
      const dedupKey = `${ALERT_TYPES.PAYMENT_CAPTURE_FAILED}_${ENTITY_TYPES.PAYMENT}_${pay._id}`;
      const existing = await OperationalAlertModel.findOne({
        dedupKey,
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
      });

      if (!existing) {
        await OperationalAlertModel.create({
          type: ALERT_TYPES.PAYMENT_CAPTURE_FAILED,
          severity: ALERT_SEVERITY.CRITICAL,
          status: ALERT_STATUS.OPEN,
          title: `Payment capture failed for order ${pay.orderId}`,
          description: `Payment transaction of ₹${pay.amount} failed verification on gateway ${pay.gateway}.`,
          entityType: ENTITY_TYPES.PAYMENT,
          entityId: String(pay._id),
          dedupKey,
          bookingId: pay.bookingId ? (pay.bookingId as any)._id || pay.bookingId : undefined,
          customerId: pay.customerId ? (pay.customerId as any)._id || pay.customerId : undefined,
          metadata: {
            orderId: pay.orderId,
            amount: pay.amount,
            gateway: pay.gateway,
          },
          triggeredAt: now,
        });
        created++;
      }
    }

    // ------------------------------------------------------------------------
    // RULE 4: Suspended Providers with Active Bookings
    // ------------------------------------------------------------------------
    const suspendedProviders = await ProviderModel.find({
      $or: [{ approvalStatus: 'SUSPENDED' }, { isSuspended: true }],
    })
      .select('_id businessName')
      .limit(20)
      .lean();

    for (const prov of suspendedProviders) {
      const activeBookingsCount = await BookingModel.countDocuments({
        providerId: prov._id,
        status: { $in: ['ACCEPTED', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS'] },
      });

      if (activeBookingsCount > 0) {
        const dedupKey = `${ALERT_TYPES.PROVIDER_SUSPENDED_WITH_BOOKINGS}_${ENTITY_TYPES.PROVIDER}_${prov._id}`;
        const existing = await OperationalAlertModel.findOne({
          dedupKey,
          status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
        });

        if (!existing) {
          await OperationalAlertModel.create({
            type: ALERT_TYPES.PROVIDER_SUSPENDED_WITH_BOOKINGS,
            severity: ALERT_SEVERITY.CRITICAL,
            status: ALERT_STATUS.OPEN,
            title: `Suspended provider "${prov.businessName}" has active bookings`,
            description: `Provider is currently suspended but retains ${activeBookingsCount} active client booking(s) requiring reassignment.`,
            entityType: ENTITY_TYPES.PROVIDER,
            entityId: String(prov._id),
            dedupKey,
            providerId: prov._id,
            metadata: {
              providerName: prov.businessName,
              activeBookingsCount,
            },
            triggeredAt: now,
          });
          created++;
        }
      }
    }

    // ------------------------------------------------------------------------
    // RULE 5: Urgent Support Ticket Response SLA (Warning @ 2h, Critical @ 4h)
    // ------------------------------------------------------------------------
    const supportWarningCutoff = new Date(
      now.getTime() - SLA_CONFIG.SUPPORT_TICKET_TIMEOUT_HOURS * 60 * 60 * 1000
    );

    const urgentTickets = await SupportTicketModel.find({
      priority: 'URGENT',
      status: 'OPEN',
      createdAt: { $lt: supportWarningCutoff },
    })
      .populate('createdBy', 'firstName lastName email')
      .limit(20)
      .lean();

    for (const ticket of urgentTickets) {
      const dedupKey = `${ALERT_TYPES.SUPPORT_TICKET_BREACH}_${ENTITY_TYPES.SUPPORT_TICKET}_${ticket._id}`;
      const existing = await OperationalAlertModel.findOne({
        dedupKey,
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
      });

      if (!existing) {
        await OperationalAlertModel.create({
          type: ALERT_TYPES.SUPPORT_TICKET_BREACH,
          severity: ALERT_SEVERITY.CRITICAL,
          status: ALERT_STATUS.OPEN,
          title: `Urgent ticket #${ticket.ticketNumber} pending response beyond SLA`,
          description: `Urgent support ticket "${ticket.subject}" has been open without assignment/mitigation beyond the 2-hour SLA window.`,
          entityType: ENTITY_TYPES.SUPPORT_TICKET,
          entityId: String(ticket._id),
          dedupKey,
          bookingId: ticket.bookingId ? (ticket.bookingId as any)._id || ticket.bookingId : undefined,
          providerId: ticket.providerId ? (ticket.providerId as any)._id || ticket.providerId : undefined,
          customerId: ticket.customerId ? (ticket.customerId as any)._id || ticket.customerId : undefined,
          metadata: {
            ticketNumber: ticket.ticketNumber,
            category: ticket.category,
            priority: ticket.priority,
          },
          triggeredAt: now,
        });
        created++;
      }
    }

    // Auto-resolve support ticket alerts when ticket is addressed or closed
    const openTicketAlerts = await OperationalAlertModel.find({
      type: ALERT_TYPES.SUPPORT_TICKET_BREACH,
      status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
    });

    for (const alert of openTicketAlerts) {
      const ticket = await SupportTicketModel.findById(alert.entityId).select('status ticketNumber').lean();
      if (ticket && ticket.status !== 'OPEN') {
        alert.status = ALERT_STATUS.RESOLVED;
        alert.resolvedAt = now;
        alert.resolutionNotes = `Auto-resolved: Support ticket #${ticket.ticketNumber} transitioned to status "${ticket.status}".`;
        await alert.save();
        resolved++;
      }
    }

    // ------------------------------------------------------------------------
    // RULE 6: Refund Request Review Overdue (Warning @ 24h, Critical @ 48h)
    // ------------------------------------------------------------------------
    const refundWarningCutoff = new Date(
      now.getTime() - SLA_CONFIG.REFUND_REVIEW_TIMEOUT_HOURS * 60 * 60 * 1000
    );
    const refundCriticalCutoff = new Date(
      now.getTime() - SLA_CONFIG.REFUND_REVIEW_TIMEOUT_HOURS * 2 * 60 * 60 * 1000
    );

    const pendingRefunds = await RefundRequestModel.find({
      status: 'REQUESTED',
      createdAt: { $lt: refundWarningCutoff },
    })
      .populate('customerId', 'name email')
      .populate('bookingId', 'bookingNumber')
      .limit(20)
      .lean();

    for (const refund of pendingRefunds) {
      const isCritical = new Date(refund.createdAt).getTime() <= refundCriticalCutoff.getTime();
      const severity = isCritical ? ALERT_SEVERITY.CRITICAL : ALERT_SEVERITY.WARNING;
      const ageHours = Math.floor((now.getTime() - new Date(refund.createdAt).getTime()) / (60 * 60 * 1000));
      const dedupKey = `${ALERT_TYPES.REFUND_REVIEW_OVERDUE}_${ENTITY_TYPES.REFUND_REQUEST}_${refund._id}`;

      const existing = await OperationalAlertModel.findOne({
        dedupKey,
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
      });

      if (!existing) {
        await OperationalAlertModel.create({
          type: ALERT_TYPES.REFUND_REVIEW_OVERDUE,
          severity,
          status: ALERT_STATUS.OPEN,
          title: `Refund request #${refund.refundNumber} pending review beyond SLA`,
          description: `Customer refund request of ₹${refund.requestedAmount} has been pending operational review for ${ageHours} hours.`,
          entityType: ENTITY_TYPES.REFUND_REQUEST,
          entityId: String(refund._id),
          dedupKey,
          bookingId: refund.bookingId ? (refund.bookingId as any)._id || refund.bookingId : undefined,
          customerId: refund.customerId ? (refund.customerId as any)._id || refund.customerId : undefined,
          metadata: {
            refundNumber: refund.refundNumber,
            requestedAmount: refund.requestedAmount,
            reason: refund.reason,
            elapsedHours: ageHours,
          },
          triggeredAt: now,
        });
        created++;
      } else if (existing.severity !== severity) {
        existing.severity = severity;
        existing.description = `Customer refund request of ₹${refund.requestedAmount} pending operational review for ${ageHours} hours (Escalated to ${severity}).`;
        if (existing.metadata) {
          existing.metadata.elapsedHours = ageHours;
        }
        await existing.save();
        updated++;
      }
    }

    // Auto-resolve refund review alerts when refund request is no longer REQUESTED
    const openRefundAlerts = await OperationalAlertModel.find({
      type: ALERT_TYPES.REFUND_REVIEW_OVERDUE,
      status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
    });

    for (const alert of openRefundAlerts) {
      const refund = await RefundRequestModel.findById(alert.entityId).select('status refundNumber').lean();
      if (refund && refund.status !== 'REQUESTED') {
        alert.status = ALERT_STATUS.RESOLVED;
        alert.resolvedAt = now;
        alert.resolutionNotes = `Auto-resolved: Refund request #${refund.refundNumber} transitioned to status "${refund.status}".`;
        await alert.save();
        resolved++;
      }
    }

    return { created, updated, resolved };
  }

  /**
   * Retrieves server-side paginated and filtered operational alerts.
   */
  public static async getAlerts(params: AlertQueryParams) {
    // Lazily evaluate on list request to guarantee freshest SLA data without mandatory external cron
    await this.evaluateSlaAlerts().catch((err) =>
      console.warn('[OperationalAlertService] Background evaluation notice:', err.message)
    );

    const page = Math.max(Number(params.page) || 1, 1);
    const limit = Math.min(Math.max(Number(params.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    if (params.status && params.status !== 'ALL') {
      filter.status = params.status;
    }

    if (params.severity && params.severity !== 'ALL') {
      filter.severity = params.severity;
    }

    if (params.entityType && params.entityType !== 'ALL') {
      filter.entityType = params.entityType;
    }

    if (params.type && params.type !== 'ALL') {
      filter.type = params.type;
    }

    if (params.startDate || params.endDate) {
      filter.triggeredAt = {};
      if (params.startDate) filter.triggeredAt.$gte = new Date(params.startDate);
      if (params.endDate) filter.triggeredAt.$lte = new Date(params.endDate);
    }

    if (params.search && params.search.trim().length > 0) {
      const sanitized = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: sanitized, $options: 'i' } },
        { description: { $regex: sanitized, $options: 'i' } },
        { 'metadata.bookingNumber': { $regex: sanitized, $options: 'i' } },
        { 'metadata.providerName': { $regex: sanitized, $options: 'i' } },
        { 'metadata.orderId': { $regex: sanitized, $options: 'i' } },
        { 'metadata.refundNumber': { $regex: sanitized, $options: 'i' } },
      ];
    }

    const sortField = params.sortBy || 'triggeredAt';
    const sortDir = params.sortOrder === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [sortField]: sortDir };

    const [items, total] = await Promise.all([
      OperationalAlertModel.find(filter)
        .populate('bookingId', 'bookingNumber status totalAmount scheduledDate scheduledTimeSlot')
        .populate('providerId', 'businessName rating approvalStatus kycStatus')
        .populate('customerId', 'name email')
        .populate('acknowledgedBy', 'name email')
        .populate('resolvedBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      OperationalAlertModel.countDocuments(filter),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Retrieves real summary statistics for executive SLA cards.
   */
  public static async getSummary(): Promise<OperationalAlertSummary> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [open, critical, warning, info, acknowledged, resolvedToday, totalOpenOrAck] = await Promise.all([
      OperationalAlertModel.countDocuments({ status: ALERT_STATUS.OPEN }),
      OperationalAlertModel.countDocuments({
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
        severity: ALERT_SEVERITY.CRITICAL,
      }),
      OperationalAlertModel.countDocuments({
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
        severity: ALERT_SEVERITY.WARNING,
      }),
      OperationalAlertModel.countDocuments({
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
        severity: ALERT_SEVERITY.INFO,
      }),
      OperationalAlertModel.countDocuments({ status: ALERT_STATUS.ACKNOWLEDGED }),
      OperationalAlertModel.countDocuments({
        status: ALERT_STATUS.RESOLVED,
        resolvedAt: { $gte: today },
      }),
      OperationalAlertModel.countDocuments({
        status: { $in: [ALERT_STATUS.OPEN, ALERT_STATUS.ACKNOWLEDGED] },
      }),
    ]);

    // Calculate real SLA breach rate against recent bookings
    const recentBookingsCount = await BookingModel.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    const breachRate = recentBookingsCount > 0
      ? Math.min(Math.round((critical / recentBookingsCount) * 100), 100)
      : critical > 0 ? 100 : 0;

    return {
      total: totalOpenOrAck,
      open,
      critical,
      warning,
      info,
      acknowledged,
      resolvedToday,
      slaBreachRate: breachRate,
    };
  }

  /**
   * Retrieves single operational alert by ID with populated references.
   */
  public static async getAlertById(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    return OperationalAlertModel.findById(id)
      .populate('bookingId')
      .populate('providerId')
      .populate('customerId', 'name email phone')
      .populate('acknowledgedBy', 'name email role')
      .populate('resolvedBy', 'name email role')
      .lean();
  }

  /**
   * Marks an alert as ACKNOWLEDGED.
   */
  public static async acknowledgeAlert(
    id: string,
    actorId: string,
    actorRole?: string,
    notes?: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid alert ID.');
    }

    const alert = await OperationalAlertModel.findById(id);
    if (!alert) {
      throw new Error('Operational alert not found.');
    }

    if (alert.status === ALERT_STATUS.RESOLVED) {
      throw new Error('Cannot acknowledge an alert that has already been resolved.');
    }

    alert.status = ALERT_STATUS.ACKNOWLEDGED;
    alert.acknowledgedAt = new Date();
    alert.acknowledgedBy = new mongoose.Types.ObjectId(actorId);
    if (notes) {
      alert.resolutionNotes = notes;
    }
    await alert.save();

    await AuditService.log({
      actorId,
      actorRole: actorRole || 'ADMIN',
      action: 'OPERATIONAL_ALERT_ACKNOWLEDGED',
      resourceType: 'OperationalAlert',
      resourceId: String(alert._id),
      details: {
        type: alert.type,
        severity: alert.severity,
        entityType: alert.entityType,
        entityId: alert.entityId,
        notes,
      },
    });

    return alert;
  }

  /**
   * Marks an alert as RESOLVED.
   */
  public static async resolveAlert(
    id: string,
    actorId: string,
    actorRole?: string,
    resolutionNotes?: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('Invalid alert ID.');
    }

    const alert = await OperationalAlertModel.findById(id);
    if (!alert) {
      throw new Error('Operational alert not found.');
    }

    alert.status = ALERT_STATUS.RESOLVED;
    alert.resolvedAt = new Date();
    alert.resolvedBy = new mongoose.Types.ObjectId(actorId);
    if (resolutionNotes) {
      alert.resolutionNotes = resolutionNotes;
    }
    await alert.save();

    await AuditService.log({
      actorId,
      actorRole: actorRole || 'ADMIN',
      action: 'OPERATIONAL_ALERT_RESOLVED',
      resourceType: 'OperationalAlert',
      resourceId: String(alert._id),
      details: {
        type: alert.type,
        severity: alert.severity,
        entityType: alert.entityType,
        entityId: alert.entityId,
        resolutionNotes,
      },
    });

    return alert;
  }
}

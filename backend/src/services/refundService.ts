import mongoose from 'mongoose';
import crypto from 'crypto';
import { RefundRequestModel, IRefundRequest } from '../models/RefundRequest.js';
import { PaymentModel } from '../models/Payment.js';
import { BookingModel } from '../models/Booking.js';
import { UserModel } from '../models/User.js';
import {
  REFUND_STATUS,
  RefundStatus,
  REFUND_REASONS,
  RefundReason,
} from '../constants/refund.js';
import { PAYMENT_STATUS } from '../constants/status.js';
import { env } from '../config/env.js';
import { AuditService } from './auditService.js';
import { NotificationService } from './notificationService.js';

export interface RequestRefundParams {
  bookingId: string;
  reason: RefundReason;
  requestedAmount?: number;
  customerNote?: string;
  ticketId?: string;
}

export interface RefundQueryParams {
  status?: string;
  reason?: string;
  search?: string;
  page?: number | string;
  limit?: number | string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class RefundService {
  /**
   * Generates a unique, human-friendly refund identifier: RFND-YYYY-XXXXXX
   */
  public static async generateRefundNumber(): Promise<string> {
    const year = new Date().getFullYear();
    for (let attempts = 0; attempts < 5; attempts++) {
      const randomSuffix = Math.floor(100000 + Math.random() * 900000);
      const refundNumber = `RFND-${year}-${randomSuffix}`;
      const exists = await RefundRequestModel.exists({ refundNumber });
      if (!exists) {
        return refundNumber;
      }
    }
    return `RFND-${year}-${Date.now().toString().slice(-6)}`;
  }

  /**
   * Creates a refund request with server-side eligibility and amount validation.
   */
  public static async requestRefund(
    userId: string,
    userRole: string,
    params: RequestRefundParams
  ): Promise<IRefundRequest> {
    if (!mongoose.Types.ObjectId.isValid(params.bookingId)) {
      throw new Error('Invalid booking ID.');
    }

    if (!Object.values(REFUND_REASONS).includes(params.reason)) {
      throw new Error(`Invalid refund reason: "${params.reason}".`);
    }

    // 1. Authoritative Booking Lookup & Ownership Check
    const booking = await BookingModel.findById(params.bookingId);
    if (!booking) {
      throw new Error('Booking not found. Cannot request a refund for a non-existent booking.');
    }

    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(userRole);
    if (!isStaff && String(booking.customerId) !== userId) {
      throw new Error('Unauthorized: You can only request refunds for bookings created by your account.');
    }

    // 2. Authoritative Payment Lookup
    const payment = await PaymentModel.findOne({
      bookingId: booking._id,
      status: { $in: [PAYMENT_STATUS.PAID, 'CAPTURED'] },
    });

    if (!payment) {
      throw new Error('No captured or paid transaction found for this booking. Unpaid bookings cannot be refunded.');
    }

    // 3. Financial Calculation of Remaining Refundable Balance
    const existingRefunds = await RefundRequestModel.find({ paymentId: payment._id });

    let alreadyRefunded = 0;
    let pendingOrProcessing = 0;

    for (const r of existingRefunds) {
      if (r.status === REFUND_STATUS.PROCESSED) {
        alreadyRefunded += r.approvedAmount || r.requestedAmount;
      } else if (
        r.status === REFUND_STATUS.REQUESTED ||
        r.status === REFUND_STATUS.UNDER_REVIEW ||
        r.status === REFUND_STATUS.APPROVED ||
        r.status === REFUND_STATUS.PROCESSING
      ) {
        pendingOrProcessing += r.approvedAmount || r.requestedAmount;
      }
    }

    const originalAmount = payment.amount;
    const remainingRefundable = Math.max(0, originalAmount - alreadyRefunded - pendingOrProcessing);

    // Validate or clamp requested amount
    let requestedAmount = remainingRefundable;
    if (params.requestedAmount !== undefined && params.requestedAmount !== null) {
      const parsed = Number(params.requestedAmount);
      if (isNaN(parsed) || parsed <= 0) {
        throw new Error('Requested refund amount must be greater than zero.');
      }
      if (parsed > remainingRefundable) {
        throw new Error(
          `Requested amount (₹${parsed}) exceeds maximum remaining refundable balance of ₹${remainingRefundable}.`
        );
      }
      requestedAmount = parsed;
    }

    const activeStatuses: string[] = [
      REFUND_STATUS.REQUESTED,
      REFUND_STATUS.UNDER_REVIEW,
      REFUND_STATUS.APPROVED,
      REFUND_STATUS.PROCESSING,
    ];
    const hasActiveRefund = existingRefunds.some((r) => activeStatuses.includes(r.status));
    if (hasActiveRefund && !isStaff) {
      throw new Error('This booking already has an active refund request under review.');
    }

    if (remainingRefundable <= 0) {
      throw new Error('This booking has already been fully refunded or has active refund requests under review.');
    }

    // 4. Generate Identifiers
    const refundNumber = await this.generateRefundNumber();
    const idempotencyKey = `rfnd_req_${booking._id}_${Date.now()}`;

    // Lookup requester details for timeline
    const requester = await UserModel.findById(userId).select('firstName lastName role').lean();
    const requesterName = requester ? `${requester.firstName} ${requester.lastName}`.trim() : 'Requester';

    const initialTimelineItem = {
      action: 'REQUESTED',
      actorId: new mongoose.Types.ObjectId(userId),
      actorRole: userRole,
      actorName: requesterName,
      details: `Refund requested for ₹${requestedAmount}. Reason: ${params.reason}`,
      timestamp: new Date(),
    };

    // 5. Persist Refund Request
    const refundRequest = await RefundRequestModel.create({
      refundNumber,
      bookingId: booking._id,
      paymentId: payment._id,
      customerId: booking.customerId,
      providerId: booking.providerId,
      ticketId: params.ticketId && mongoose.Types.ObjectId.isValid(params.ticketId)
        ? new mongoose.Types.ObjectId(params.ticketId)
        : undefined,
      originalAmount,
      alreadyRefundedAmount: alreadyRefunded,
      remainingRefundableAmount: remainingRefundable,
      requestedAmount,
      currency: payment.currency || 'INR',
      reason: params.reason,
      customerNote: params.customerNote?.trim(),
      status: REFUND_STATUS.REQUESTED,
      gateway: payment.gateway || 'RAZORPAY',
      idempotencyKey,
      requestedBy: new mongoose.Types.ObjectId(userId),
      timeline: [initialTimelineItem],
    });

    // 6. Audit Trail
    await AuditService.log({
      actorId: userId,
      actorRole: userRole,
      action: 'REFUND_REQUESTED',
      resourceType: 'RefundRequest',
      resourceId: String(refundRequest._id),
      details: {
        refundNumber: refundRequest.refundNumber,
        bookingNumber: booking.bookingNumber,
        requestedAmount,
        originalAmount,
        reason: params.reason,
      },
    });

    // 7. Notification to Customer
    await NotificationService.send(
      String(booking.customerId),
      `Refund Request Received: ${refundNumber}`,
      `Your refund request of ₹${requestedAmount} for booking #${booking.bookingNumber} is being reviewed by operations.`,
      'REFUND_REQUESTED',
      { refundId: String(refundRequest._id), refundNumber }
    ).catch((err) => console.warn('[RefundService] Notification error:', err.message));

    return refundRequest;
  }

  /**
   * Retrieves paginated refund requests with RBAC data isolation.
   */
  public static async getRefunds(
    user: { id: string; role: string },
    params: RefundQueryParams
  ) {
    const page = Math.max(Number(params.page) || 1, 1);
    const limit = Math.min(Math.max(Number(params.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);

    if (!isStaff) {
      filter.customerId = new mongoose.Types.ObjectId(user.id);
    }

    if (params.status && params.status !== 'ALL') {
      filter.status = params.status;
    }

    if (params.reason && params.reason !== 'ALL') {
      filter.reason = params.reason;
    }

    if (params.search && params.search.trim().length > 0) {
      const sanitized = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { refundNumber: { $regex: sanitized, $options: 'i' } },
        { customerNote: { $regex: sanitized, $options: 'i' } },
        { rejectionReason: { $regex: sanitized, $options: 'i' } },
        { gatewayRefundId: { $regex: sanitized, $options: 'i' } },
      ];
    }

    const sortField = params.sortBy || 'createdAt';
    const sortDir = params.sortOrder === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [sortField]: sortDir };

    const [items, total] = await Promise.all([
      RefundRequestModel.find(filter)
        .populate('customerId', 'firstName lastName email phone')
        .populate('providerId', 'businessName rating')
        .populate('bookingId', 'bookingNumber status totalAmount scheduledDate scheduledTimeSlot')
        .populate('paymentId', 'orderId paymentId amount status gateway')
        .populate('reviewedBy', 'firstName lastName email role')
        .populate('requestedBy', 'firstName lastName email role')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      RefundRequestModel.countDocuments(filter),
    ]);

    // Privacy protection: Scrub internal notes for client viewers
    const sanitizedItems = items.map((r: any) => {
      if (!isStaff && Array.isArray(r.internalNotes)) {
        r.internalNotes = [];
      }
      return r;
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
   * Retrieves single refund request by ID with strict ownership enforcement.
   */
  public static async getRefundById(
    refundId: string,
    user: { id: string; role: string }
  ): Promise<IRefundRequest | null> {
    if (!mongoose.Types.ObjectId.isValid(refundId)) {
      return null;
    }

    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);

    const refund = await RefundRequestModel.findById(refundId)
      .populate('customerId', 'firstName lastName email phone')
      .populate('providerId', 'businessName rating')
      .populate('bookingId', 'bookingNumber status totalAmount scheduledDate scheduledTimeSlot')
      .populate('paymentId', 'orderId paymentId amount status gateway')
      .populate('reviewedBy', 'firstName lastName email role')
      .populate('requestedBy', 'firstName lastName email role')
      .lean();

    if (!refund) {
      return null;
    }

    const currentUserId = user.id || (user as any).userId || (user as any)._id;
    if (!isStaff && String((refund.customerId as any)?._id || refund.customerId) !== String(currentUserId)) {
      throw new Error('Forbidden: You do not have permission to view this refund request.');
    }

    if (!isStaff) {
      delete (refund as any).internalNotes;
    }

    return refund as any;
  }

  /**
   * Marks a refund request UNDER_REVIEW by operational staff.
   */
  public static async reviewRefund(
    refundId: string,
    user: { id: string; role: string }
  ): Promise<IRefundRequest> {
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) {
      throw new Error('Forbidden: Only authorized operational staff can review refund requests.');
    }

    const refund = await RefundRequestModel.findById(refundId);
    if (!refund) {
      throw new Error('Refund request not found.');
    }

    if (refund.status !== REFUND_STATUS.REQUESTED) {
      return refund; // Already reviewed or advanced
    }

    const operatorId = user.id || (user as any)._id || (user as any).userId;
    const reviewer = await UserModel.findById(operatorId).select('firstName lastName role').lean();
    const reviewerName = reviewer ? `${reviewer.firstName} ${reviewer.lastName}`.trim() : 'Operator';

    refund.status = REFUND_STATUS.UNDER_REVIEW;
    refund.reviewedBy = new mongoose.Types.ObjectId(operatorId);
    refund.reviewedAt = new Date();
    refund.timeline.push({
      action: 'REVIEW_STARTED',
      actorId: new mongoose.Types.ObjectId(operatorId),
      actorRole: user.role,
      actorName: reviewerName,
      details: 'Refund investigation initiated by operations.',
      timestamp: new Date(),
    });

    await refund.save();

    await AuditService.log({
      actorId: user.id,
      actorRole: user.role,
      action: 'REFUND_REVIEW_STARTED',
      resourceType: 'RefundRequest',
      resourceId: String(refund._id),
      details: { refundNumber: refund.refundNumber },
    });

    return refund;
  }

  /**
   * Approves a refund request for gateway execution.
   */
  public static async approveRefund(
    refundId: string,
    user: { id: string; role: string },
    approvedAmount?: number
  ): Promise<IRefundRequest> {
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) {
      throw new Error('Forbidden: Only authorized operational staff can approve refunds.');
    }

    const refund = await RefundRequestModel.findById(refundId);
    if (!refund) {
      throw new Error('Refund request not found.');
    }

    if (refund.status === REFUND_STATUS.APPROVED) {
      return refund;
    }

    if (refund.status === REFUND_STATUS.PROCESSED) {
      throw new Error('Refund request cannot be approved in status "PROCESSED".');
    }

    if (refund.status !== REFUND_STATUS.REQUESTED && refund.status !== REFUND_STATUS.UNDER_REVIEW) {
      throw new Error(`Cannot approve refund in current status "${refund.status}".`);
    }

    let finalApprovedAmount = refund.requestedAmount;
    const finalAmountInput = typeof approvedAmount === 'object' && approvedAmount !== null
      ? (approvedAmount as any).approvedAmount
      : approvedAmount;
    const approvalNote = typeof approvedAmount === 'object' && approvedAmount !== null
      ? (approvedAmount as any).note
      : undefined;

    if (finalAmountInput !== undefined && finalAmountInput !== null) {
      const parsed = Number(finalAmountInput);
      if (isNaN(parsed) || parsed <= 0) {
        throw new Error('Approved refund amount must be greater than zero.');
      }
      if (parsed > refund.remainingRefundableAmount) {
        throw new Error(
          `Approved amount (₹${parsed}) exceeds maximum refundable balance of ₹${refund.remainingRefundableAmount}.`
        );
      }
      finalApprovedAmount = parsed;
    }

    const operatorId = user.id || (user as any)._id || (user as any).userId;
    const reviewer = await UserModel.findById(operatorId).select('firstName lastName role').lean();
    const reviewerName = reviewer ? `${reviewer.firstName} ${reviewer.lastName}`.trim() : 'Operator';

    refund.status = REFUND_STATUS.APPROVED;
    refund.approvedAmount = finalApprovedAmount;
    refund.reviewedBy = new mongoose.Types.ObjectId(operatorId);
    refund.reviewedAt = new Date();
    refund.timeline.push({
      action: 'APPROVED',
      actorId: new mongoose.Types.ObjectId(operatorId),
      actorRole: user.role,
      actorName: reviewerName,
      details: approvalNote || `Refund approved for ₹${finalApprovedAmount}. Ready for gateway dispatch.`,
      timestamp: new Date(),
    });

    await refund.save();

    await AuditService.log({
      actorId: operatorId,
      actorRole: user.role,
      action: 'REFUND_APPROVED',
      resourceType: 'RefundRequest',
      resourceId: String(refund._id),
      details: {
        refundNumber: refund.refundNumber,
        approvedAmount: finalApprovedAmount,
      },
    });

    await NotificationService.send(
      String(refund.customerId),
      `Refund Approved: ${refund.refundNumber}`,
      `Your refund request of ₹${finalApprovedAmount} has been approved and is queued for gateway disbursement.`,
      'REFUND_APPROVED',
      { refundId: String(refund._id), refundNumber: refund.refundNumber }
    ).catch((err) => console.warn('[RefundService] Notification error:', err.message));

    return refund;
  }

  /**
   * Rejects a refund request with mandatory business justification.
   */
  public static async rejectRefund(
    refundId: string,
    user: { id: string; role: string },
    rejectionReason: string
  ): Promise<IRefundRequest> {
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) {
      throw new Error('Forbidden: Only authorized operational staff can reject refund requests.');
    }

    if (!rejectionReason || rejectionReason.trim().length < 5) {
      throw new Error('A detailed business rejection reason is required (minimum 5 characters).');
    }

    const refund = await RefundRequestModel.findById(refundId);
    if (!refund) {
      throw new Error('Refund request not found.');
    }

    if (refund.status === REFUND_STATUS.PROCESSED) {
      throw new Error('Cannot reject a refund that has already been processed by the payment gateway.');
    }

    const operatorId = user.id || (user as any)._id || (user as any).userId;
    const reviewer = await UserModel.findById(operatorId).select('firstName lastName role').lean();
    const reviewerName = reviewer ? `${reviewer.firstName} ${reviewer.lastName}`.trim() : 'Operator';

    refund.status = REFUND_STATUS.REJECTED;
    refund.rejectionReason = rejectionReason.trim();
    refund.reviewedBy = new mongoose.Types.ObjectId(operatorId);
    refund.reviewedAt = new Date();
    refund.timeline.push({
      action: 'REJECTED',
      actorId: new mongoose.Types.ObjectId(operatorId),
      actorRole: user.role,
      actorName: reviewerName,
      details: `Refund rejected: ${rejectionReason.trim()}`,
      timestamp: new Date(),
    });

    await refund.save();

    await AuditService.log({
      actorId: operatorId,
      actorRole: user.role,
      action: 'REFUND_REJECTED',
      resourceType: 'RefundRequest',
      resourceId: String(refund._id),
      details: {
        refundNumber: refund.refundNumber,
        rejectionReason: rejectionReason.trim(),
      },
    });

    await NotificationService.send(
      String(refund.customerId),
      `Refund Request Rejected: ${refund.refundNumber}`,
      `Your refund request could not be approved. Reason: ${rejectionReason.trim()}`,
      'REFUND_REJECTED',
      { refundId: String(refund._id), refundNumber: refund.refundNumber }
    ).catch((err) => console.warn('[RefundService] Notification error:', err.message));

    return refund;
  }

  /**
   * Executes authoritative financial gateway disbursement.
   * Enforces strict idempotency and concurrency guards.
   */
  public static async processRefund(
    refundId: string,
    user: { id: string; role: string }
  ): Promise<IRefundRequest> {
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) {
      throw new Error('Forbidden: Only authorized operational staff can initiate payment gateway refunds.');
    }

    const operatorId = user.id || (user as any)._id || (user as any).userId;
    // 1. Atomic concurrency guard: transition to PROCESSING
    const refund = await RefundRequestModel.findOneAndUpdate(
      {
        _id: refundId,
        status: { $in: [REFUND_STATUS.APPROVED, REFUND_STATUS.FAILED] },
      },
      {
        status: REFUND_STATUS.PROCESSING,
        $push: {
          timeline: {
            action: 'GATEWAY_INITIATED',
            actorId: new mongoose.Types.ObjectId(operatorId),
            actorRole: user.role,
            details: 'Disbursement initiated with payment gateway.',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!refund) {
      const current = await RefundRequestModel.findById(refundId);
      if (!current) throw new Error('Refund request not found.');
      if (current.status === REFUND_STATUS.PROCESSED) return current;
      throw new Error(`Refund cannot be processed from status "${current.status}". It must be APPROVED first.`);
    }

    const payment = await PaymentModel.findById(refund.paymentId);
    if (!payment) {
      refund.status = REFUND_STATUS.FAILED;
      refund.failureReason = 'Payment record not found.';
      await refund.save();
      throw new Error('Associated payment record was not found.');
    }

    const disbursementAmount = refund.approvedAmount || refund.requestedAmount;
    const amountInPaise = Math.round(disbursementAmount * 100);

    let gatewaySuccess = false;
    let gatewayRefundId = '';
    let failureDetail = '';

    // 2. Gateway execution
    const isRealRazorpay =
      process.env.NODE_ENV !== 'test' &&
      env.PAYMENT_KEY_ID &&
      !env.PAYMENT_KEY_ID.includes('rzp_test_servicehub') &&
      payment.paymentId &&
      !payment.paymentId.startsWith('pay_mock') &&
      !payment.paymentId.startsWith('pay_test_');

    if (isRealRazorpay) {
      try {
        const authHeader = Buffer.from(`${env.PAYMENT_KEY_ID}:${env.PAYMENT_KEY_SECRET}`).toString('base64');
        const rzpResponse = await fetch(`https://api.razorpay.com/v1/payments/${payment.paymentId}/refund`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountInPaise,
            notes: {
              refundNumber: refund.refundNumber,
              refundId: String(refund._id),
            },
          }),
        });

        const rzpData: any = await rzpResponse.json();
        if (rzpResponse.ok && rzpData.id) {
          gatewaySuccess = true;
          gatewayRefundId = rzpData.id;
        } else {
          gatewaySuccess = false;
          failureDetail = rzpData.error?.description || 'Gateway disbursement rejected.';
        }
      } catch (err: any) {
        gatewaySuccess = false;
        failureDetail = err.message || 'Network error communicating with payment gateway.';
      }
    } else {
      // Test / development environment simulation
      gatewaySuccess = true;
      gatewayRefundId = `rfnd_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }

    // 3. Post-gateway state resolution
    if (gatewaySuccess) {
      refund.status = REFUND_STATUS.PROCESSED;
      refund.gatewayRefundId = gatewayRefundId;
      refund.gatewayStatus = 'processed';
      refund.processedAt = new Date();
      refund.alreadyRefundedAmount += disbursementAmount;
      refund.remainingRefundableAmount = Math.max(0, refund.remainingRefundableAmount - disbursementAmount);
      refund.timeline.push({
        action: 'PROCESSED',
        actorId: new mongoose.Types.ObjectId(user.id),
        actorRole: user.role,
        details: `Gateway confirmed refund (ID: ${gatewayRefundId}). ₹${disbursementAmount} returned to source.`,
        timestamp: new Date(),
      });

      await refund.save();

      // Check if original payment is now fully refunded
      const allProcessed = await RefundRequestModel.find({
        paymentId: payment._id,
        status: REFUND_STATUS.PROCESSED,
      });
      const totalRefundedSum = allProcessed.reduce(
        (sum, r) => sum + (r.approvedAmount || r.requestedAmount),
        0
      );

      if (totalRefundedSum >= payment.amount) {
        payment.status = PAYMENT_STATUS.REFUNDED;
        await payment.save();
      }

      await AuditService.log({
        actorId: operatorId,
        actorRole: user.role,
        action: 'REFUND_PROCESSED',
        resourceType: 'RefundRequest',
        resourceId: String(refund._id),
        details: {
          refundNumber: refund.refundNumber,
          gatewayRefundId,
          amount: disbursementAmount,
        },
      });

      await NotificationService.send(
        String(refund.customerId),
        `Refund Processed: ₹${disbursementAmount}`,
        `Your refund of ₹${disbursementAmount} (${refund.refundNumber}) has been processed and credited to your original payment method.`,
        'REFUND_PROCESSED',
        { refundId: String(refund._id), gatewayRefundId }
      ).catch((err) => console.warn('[RefundService] Notification error:', err.message));

      return refund;
    } else {
      refund.status = REFUND_STATUS.FAILED;
      refund.failureReason = failureDetail;
      refund.timeline.push({
        action: 'FAILED',
        actorId: new mongoose.Types.ObjectId(operatorId),
        actorRole: user.role,
        details: `Gateway refund failed: ${failureDetail}`,
        timestamp: new Date(),
      });

      await refund.save();

      await AuditService.log({
        actorId: operatorId,
        actorRole: user.role,
        action: 'REFUND_FAILED',
        resourceType: 'RefundRequest',
        resourceId: String(refund._id),
        details: { refundNumber: refund.refundNumber, failureReason: failureDetail },
      });

      throw new Error(`Payment gateway refund failed: ${failureDetail}`);
    }
  }

  /**
   * Adds a private staff internal note.
   */
  public static async addInternalNote(
    refundId: string,
    user: { id: string; role: string },
    note: string
  ): Promise<IRefundRequest> {
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'SUPPORT', 'MANAGER'].includes(user.role);
    if (!isStaff) throw new Error('Forbidden: Only operational staff can add internal notes.');
    if (!note?.trim()) throw new Error('Note content cannot be empty.');

    const refund = await RefundRequestModel.findById(refundId);
    if (!refund) throw new Error('Refund request not found.');

    const operatorId = user.id || (user as any)._id || (user as any).userId;
    const author = await UserModel.findById(operatorId).select('firstName lastName role').lean();
    const authorName = author ? `${author.firstName} ${author.lastName}`.trim() : 'Staff';

    refund.internalNotes.push({
      authorId: new mongoose.Types.ObjectId(operatorId),
      authorName,
      note: note.trim(),
      createdAt: new Date(),
    });

    await refund.save();

    await AuditService.log({
      actorId: operatorId,
      actorRole: user.role,
      action: 'REFUND_INTERNAL_NOTE_ADDED',
      resourceType: 'RefundRequest',
      resourceId: String(refund._id),
      details: { refundNumber: refund.refundNumber },
    });

    return refund;
  }

  /**
   * Computes real KPI summary metrics directly from database records.
   */
  public static async getSummary() {
    const [total, requested, underReview, approved, processing, processed, failed, rejected, processedAgg] =
      await Promise.all([
        RefundRequestModel.countDocuments(),
        RefundRequestModel.countDocuments({ status: REFUND_STATUS.REQUESTED }),
        RefundRequestModel.countDocuments({ status: REFUND_STATUS.UNDER_REVIEW }),
        RefundRequestModel.countDocuments({ status: REFUND_STATUS.APPROVED }),
        RefundRequestModel.countDocuments({ status: REFUND_STATUS.PROCESSING }),
        RefundRequestModel.countDocuments({ status: REFUND_STATUS.PROCESSED }),
        RefundRequestModel.countDocuments({ status: REFUND_STATUS.FAILED }),
        RefundRequestModel.countDocuments({ status: REFUND_STATUS.REJECTED }),
        RefundRequestModel.aggregate([
          { $match: { status: REFUND_STATUS.PROCESSED } },
          { $group: { _id: null, totalDisbursed: { $sum: { $ifNull: ['$approvedAmount', '$requestedAmount'] } } } },
        ]),
      ]);

    return {
      total,
      requested,
      underReview,
      approved,
      processing,
      processed,
      failed,
      rejected,
      totalRefundedAmount: processedAgg[0]?.totalDisbursed || 0,
    };
  }
}

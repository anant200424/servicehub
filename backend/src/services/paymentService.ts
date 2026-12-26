import crypto from 'crypto';
import { PaymentModel, IPayment } from '../models/Payment.js';
import { PaymentTransactionModel } from '../models/PaymentTransaction.js';
import { BookingModel } from '../models/Booking.js';
import { ProviderModel } from '../models/Provider.js';
import { ServiceModel } from '../models/Service.js';
import { AddressModel } from '../models/Address.js';
import { UserModel } from '../models/User.js';
import { env } from '../config/env.js';
import { timingSafeCompare } from '../utils/crypto.js';
import { PAYMENT_STATUS, BOOKING_STATUS } from '../constants/status.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { ROLES } from '../constants/roles.js';
import { AuditService } from './auditService.js';
import { NotificationService } from './notificationService.js';
import { RefundRequestModel } from '../models/RefundRequest.js';
import { REFUND_STATUS } from '../constants/refund.js';
import mongoose from 'mongoose';

export class PaymentService {  private static razorpayAuthHeader(): string {
    const token = Buffer.from(`${env.PAYMENT_KEY_ID}:${env.PAYMENT_KEY_SECRET}`).toString('base64');
    return `Basic ${token}`;
  }

  /**
   * Creates a real Razorpay order via the Orders API.
   * Amount is sent in the smallest currency unit (paise for INR).
   */
  private static async createRazorpayOrder(booking: any): Promise<{ orderId: string; amount: number; currency: string }> {
    const amountInPaise = Math.round(Number(booking.totalAmount) * 100);
    const currency = booking.currency || 'INR';

    let response: Response;
    try {
      response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: this.razorpayAuthHeader(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency,
          receipt: String(booking.bookingNumber || booking._id.toString()).slice(0, 40),
          notes: {
            bookingId: booking._id.toString(),
            bookingNumber: booking.bookingNumber || '',
            customerId: booking.customerId?.toString() || '',
          },
        }),
        signal: AbortSignal.timeout(15000),
      });
    } catch (networkErr: any) {
      console.error('[PaymentService] Razorpay network error:', networkErr?.message);
      const err: any = new Error('Payment gateway is unreachable right now. Please try again.');
      err.statusCode = 502;
      err.code = ERROR_CODES.PAYMENT_FAILED;
      throw err;
    }

    const data: any = await response.json().catch(() => ({}));
    if (!response.ok || !data?.id) {
      const description = data?.error?.description || data?.message || `HTTP ${response.status}`;
      console.error('[PaymentService] Razorpay order creation failed:', description);
      const err: any = new Error(`Payment gateway error: ${description}`);
      err.statusCode = 502;
      err.code = ERROR_CODES.PAYMENT_FAILED;
      throw err;
    }

    return { orderId: data.id, amount: Number(data.amount), currency: data.currency || currency };
  }

  public static async createOrder(bookingId: string, userId: string) {
    let booking: any = null;
    if (bookingId && mongoose.isValidObjectId(bookingId)) {
      booking = await BookingModel.findById(bookingId);
    }
    if (!booking && bookingId) {
      booking = await BookingModel.findOne({ bookingNumber: bookingId });
    }
    if (!booking) {
      const err: any = new Error('Booking not found. Please create a booking before initiating payment.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }
    if (booking.customerId?.toString() !== userId) {
      const err: any = new Error('You are not authorized to pay for this booking.');
      err.statusCode = 403;
      err.code = ERROR_CODES.FORBIDDEN;
      throw err;
    }
    if (booking.paymentStatus === PAYMENT_STATUS.PAID) {
      const err: any = new Error('This booking is already paid.');
      err.statusCode = 409;
      err.code = ERROR_CODES.CONFLICT;
      throw err;
    }

    const amountInPaise = Math.round(Number(booking.totalAmount) * 100);
    const currency = booking.currency || 'INR';
    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      const err: any = new Error('Booking amount is invalid for online payment.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const existingPayment = await PaymentModel.findOne({ bookingId: booking._id });
    let gatewayOrderId: string;
    let gatewayAmount = amountInPaise;
    let gatewayCurrency = currency;

    if (
      existingPayment &&
      existingPayment.status === PAYMENT_STATUS.PENDING &&
      existingPayment.orderId?.startsWith('order_') &&
      existingPayment.amount === booking.totalAmount &&
      existingPayment.currency === currency
    ) {
      // Reuse the same pending Razorpay order so checkouts/reopens never create orphan orders.
      gatewayOrderId = existingPayment.orderId;
    } else {
      const created = await this.createRazorpayOrder(booking);
      gatewayOrderId = created.orderId;
      gatewayAmount = created.amount;
      gatewayCurrency = created.currency;
    }

    const payment = await PaymentModel.findOneAndUpdate(
      { bookingId: booking._id },
      {
        $set: {
          customerId: booking.customerId,
          orderId: gatewayOrderId,
          amount: booking.totalAmount, // stored in rupees for ledger/transaction display
          currency: gatewayCurrency,
          status: PAYMENT_STATUS.PENDING,
          gateway: env.PAYMENT_GATEWAY || 'RAZORPAY',
        },
        $unset: { paymentId: '', signature: '' },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return {
      orderId: payment.orderId,
      amount: payment.amount, // rupees (ledger/display value, backward compatible)
      amountInPaise: gatewayAmount, // smallest currency unit (paise) for Razorpay Checkout
      amountInRupees: payment.amount,
      currency: payment.currency,
      keyId: env.PAYMENT_KEY_ID,
      bookingNumber: booking.bookingNumber,
      bookingId: booking._id.toString(),
    };
  }

  public static async verifyPayment(
    bookingId: string,
    orderId: string,
    paymentId: string,
    clientSignature: string,
    userId: string
  ) {
    const payment = await PaymentModel.findOne({ orderId });
    if (!payment) {
      const err: any = new Error('Payment order not found. Please create a fresh payment order.');
      err.statusCode = 404;
      err.code = ERROR_CODES.NOT_FOUND;
      throw err;
    }
    if (payment.customerId?.toString() !== userId) {
      const err: any = new Error('You are not authorized to verify this payment.');
      err.statusCode = 403;
      err.code = ERROR_CODES.FORBIDDEN;
      throw err;
    }

    // Authoritative Razorpay Checkout cryptographic HMAC verification:
    // signature = HMAC_SHA256(key_secret, "<razorpay_order_id>|<razorpay_payment_id>")
    const generatedSignature = crypto
      .createHmac('sha256', env.PAYMENT_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const isSignatureValid = timingSafeCompare(generatedSignature, String(clientSignature || '').trim());

    if (!isSignatureValid) {
      await AuditService.log({
        actorId: userId,
        action: 'PAYMENT_VERIFICATION_FAILED',
        resourceType: 'PAYMENT',
        resourceId: payment._id.toString(),
        result: 'FAILURE',
        details: { orderId, paymentId },
      });

      const err: any = new Error('Invalid payment signature. Transaction could not be verified.');
      err.statusCode = 400;
      err.code = ERROR_CODES.PAYMENT_FAILED;
      throw err;
    }

    if (bookingId && mongoose.isValidObjectId(bookingId) && payment.bookingId.toString() !== bookingId) {
      const err: any = new Error('Payment order does not belong to the specified booking.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    const loadBooking = async () => (payment.bookingId ? BookingModel.findById(payment.bookingId) : null);

    // Idempotent: repeated verification returns the already-captured result
    if (payment.status === PAYMENT_STATUS.PAID) {
      const booking = await loadBooking();
      const existingTx = await PaymentTransactionModel.findOne({
        idempotencyKey: `tx_${orderId}_${payment.paymentId || paymentId}`,
      });
      return {
        success: true,
        message: 'Payment already verified and captured.',
        transactionId: existingTx?.idempotencyKey || `tx_${orderId}_${payment.paymentId || paymentId}`,
        payment,
        booking,
      };
    }

    payment.paymentId = paymentId;
    payment.signature = clientSignature;
    payment.status = PAYMENT_STATUS.PAID;
    await payment.save();

    // Update Booking payment + status
    const booking = payment.bookingId
      ? await BookingModel.findByIdAndUpdate(
          payment.bookingId,
          { paymentStatus: PAYMENT_STATUS.PAID, status: BOOKING_STATUS.ACCEPTED },
          { new: true }
        )
      : null;

    // Record Transaction with Idempotency Key in MongoDB
    const idempotencyKey = `tx_${orderId}_${paymentId}`;
    const tx = await PaymentTransactionModel.findOneAndUpdate(
      { idempotencyKey },
      {
        paymentId: payment._id,
        event: 'payment.captured',
        idempotencyKey,
        rawPayload: {
          orderId,
          paymentId,
          amount: payment.amount,
          currency: payment.currency,
          gateway: payment.gateway,
          verifiedAt: new Date(),
        },
        status: 'CAPTURED',
      },
      { upsert: true, new: true }
    );

    // Notify Customer
    try {
      await NotificationService.send(
        userId,
        'Payment Successful',
        `Your payment of Rs ${payment.amount} for booking #${booking?.bookingNumber || 'BK-HUB'} was verified and captured.`,
        'PAYMENT_SUCCESS',
        { bookingId: booking?._id?.toString(), transactionId: tx._id.toString() }
      );
    } catch {
      // Non-blocking notification
    }

    await AuditService.log({
      actorId: userId,
      action: 'PAYMENT_VERIFIED',
      resourceType: 'PAYMENT',
      resourceId: payment._id.toString(),
      details: { amount: payment.amount, orderId, paymentId, txId: tx._id.toString() },
    });

    return {
      success: true,
      message: 'Payment verified and transaction captured successfully.',
      transactionId: tx.idempotencyKey,
      payment,
      booking,
    };
  }


  public static async getTransactions(user: any) {
    const role = user.role;
    const userId = user.id;

    // 1. ADMIN, MANAGER, SUPER_ADMIN: Return all transactions across platform
    if (role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN || role === ROLES.MANAGER) {
      const payments = await PaymentModel.find()
        .sort({ createdAt: -1 })
        .limit(100)
        .populate({
          path: 'bookingId',
          populate: [
            { path: 'serviceId', select: 'name basePrice' },
            { path: 'providerId', populate: { path: 'userId', select: 'firstName lastName phone' } },
            { path: 'customerId', select: 'firstName lastName email phone' },
          ],
        })
        .populate('customerId', 'firstName lastName email phone');

      const transactions = await PaymentTransactionModel.find()
        .sort({ createdAt: -1 })
        .limit(100);

      const txMap = new Map();
      transactions.forEach((t) => txMap.set(t.paymentId.toString(), t));

      return payments.map((p: any) => {
        const tx = txMap.get(p._id.toString());
        const booking = p.bookingId;
        const customer = booking?.customerId || p.customerId;
        const provider = booking?.providerId;
        const service = booking?.serviceId;

        return {
          id: tx?._id?.toString() || p._id.toString(),
          transactionId: tx?.idempotencyKey || `TXN-${p.orderId?.slice(-8) || p._id.toString().slice(-8)}`,
          orderId: p.orderId,
          paymentId: p.paymentId || 'pay_verified',
          amount: p.amount,
          currency: p.currency || 'INR',
          status: p.status === PAYMENT_STATUS.PAID ? 'CAPTURED' : p.status,
          gateway: p.gateway || 'RAZORPAY',
          bookingNumber: booking?.bookingNumber || 'BK-HUB-01',
          serviceName: service?.name || 'Home Maintenance Service',
          customerName: customer ? `${customer.firstName || ''} ${customer.lastName || ''}`.trim() : 'Customer',
          customerEmail: customer?.email || 'customer@servicehub.com',
          providerName: provider ? (provider.businessName || (provider.userId ? `${provider.userId.firstName} ${provider.userId.lastName}` : 'Assigned Provider')) : 'ServiceHub Pro',
          createdAt: tx?.createdAt || p.createdAt,
        };
      });
    }

    // 2. PROVIDER: Return transactions for this provider's jobs
    if (role === ROLES.PROVIDER) {
      const provider = await ProviderModel.findOne({ userId });
      if (!provider) {
        return [];
      }

      const bookings = await BookingModel.find({ providerId: provider._id })
        .populate('serviceId', 'name basePrice')
        .populate('customerId', 'firstName lastName email phone')
        .sort({ createdAt: -1 });

      const bookingIds = bookings.map((b) => b._id);
      const payments = await PaymentModel.find({ bookingId: { $in: bookingIds } });
      const paymentMap = new Map();
      payments.forEach((p) => paymentMap.set(p.bookingId.toString(), p));

      const paymentIds = payments.map((p) => p._id);
      const transactions = await PaymentTransactionModel.find({ paymentId: { $in: paymentIds } });
      const txMap = new Map();
      transactions.forEach((t) => txMap.set(t.paymentId.toString(), t));

      return bookings.map((b: any) => {
        const p = paymentMap.get(b._id.toString());
        const tx = p ? txMap.get(p._id.toString()) : null;
        const gross = p?.amount || b.totalAmount || 799;
        const platformFee = Math.round(gross * 0.15); // 15% platform share
        const netPayout = gross - platformFee;

        return {
          id: tx?._id?.toString() || b._id.toString(),
          transactionId: tx?.idempotencyKey || `TXN-PRV-${b.bookingNumber?.slice(-6) || b._id.toString().slice(-6)}`,
          orderId: p?.orderId || `order_${b.bookingNumber}`,
          paymentId: p?.paymentId || 'pay_captured',
          amount: gross,
          netPayout,
          platformFee,
          currency: b.currency || 'INR',
          status: (p?.status === PAYMENT_STATUS.PAID || b.paymentStatus === PAYMENT_STATUS.PAID) ? 'CAPTURED' : 'PENDING',
          gateway: p?.gateway || 'RAZORPAY',
          bookingNumber: b.bookingNumber,
          serviceName: b.serviceId?.name || 'Home Maintenance Service',
          customerName: b.customerId ? `${b.customerId.firstName || ''} ${b.customerId.lastName || ''}`.trim() : 'Customer',
          createdAt: tx?.createdAt || p?.createdAt || b.createdAt,
        };
      });
    }

    // 3. CUSTOMER: Return customer's own payment transactions
    const payments = await PaymentModel.find({ customerId: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: 'bookingId',
        populate: [
          { path: 'serviceId', select: 'name basePrice' },
          { path: 'providerId', populate: { path: 'userId', select: 'firstName lastName phone' } },
        ],
      });

    const paymentIds = payments.map((p) => p._id);
    const transactions = await PaymentTransactionModel.find({ paymentId: { $in: paymentIds } });
    const txMap = new Map();
    transactions.forEach((t) => txMap.set(t.paymentId.toString(), t));

    return payments.map((p: any) => {
      const tx = txMap.get(p._id.toString());
      const booking = p.bookingId;
      const provider = booking?.providerId;
      const service = booking?.serviceId;

      return {
        id: tx?._id?.toString() || p._id.toString(),
        transactionId: tx?.idempotencyKey || `TXN-${p.orderId?.slice(-8) || p._id.toString().slice(-8)}`,
        orderId: p.orderId,
        paymentId: p.paymentId || 'pay_verified',
        amount: p.amount,
        currency: p.currency || 'INR',
        status: p.status === PAYMENT_STATUS.PAID ? 'PAID' : p.status,
        gateway: p.gateway || 'RAZORPAY',
        bookingNumber: booking?.bookingNumber || 'BK-2026-89412',
        serviceName: service?.name || 'Home Maintenance Service',
        providerName: provider ? (provider.businessName || (provider.userId ? `${provider.userId.firstName} ${provider.userId.lastName}` : 'Specialist')) : 'ServiceHub Specialist',
        createdAt: tx?.createdAt || p.createdAt,
      };
    });
  }
  public static async handleWebhook(eventPayload: any, signatureHeader?: string, rawBody?: string) {
    const eventId =
      eventPayload?.id ||
      `evt_${crypto
        .createHash('sha256')
        .update(typeof rawBody === 'string' && rawBody.length > 0 ? rawBody : JSON.stringify(eventPayload || {}))
        .digest('hex')
        .slice(0, 32)}`;

    // 1. Razorpay webhook HMAC verification over the EXACT raw request body
    const trimmedSignature = signatureHeader ? String(signatureHeader).trim() : '';
    const signedPayload = typeof rawBody === 'string' && rawBody.length > 0 ? rawBody : JSON.stringify(eventPayload);
    if (trimmedSignature) {
      const expected = crypto
        .createHmac('sha256', env.PAYMENT_WEBHOOK_SECRET)
        .update(signedPayload)
        .digest('hex');

      if (!timingSafeCompare(expected, trimmedSignature)) {
        const err: any = new Error('Invalid webhook signature.');
        err.statusCode = 400;
        err.code = ERROR_CODES.PAYMENT_FAILED;
        throw err;
      }
    } else if (env.NODE_ENV === 'production') {
      const err: any = new Error('Missing required webhook signature header in production.');
      err.statusCode = 400;
      err.code = ERROR_CODES.VALIDATION_ERROR;
      throw err;
    }

    // 2. Webhook Idempotency Check
    const existingTx = await PaymentTransactionModel.findOne({ idempotencyKey: eventId });
    if (existingTx) {
      return { status: 'already_processed' };
    }

    const eventName: string = eventPayload?.event || 'generic.webhook';
    const paymentEntity = eventPayload?.payload?.payment?.entity;
    const orderEntity = eventPayload?.payload?.order?.entity;
    const refundEntity = eventPayload?.payload?.refund?.entity;
    const gatewayOrderId = paymentEntity?.order_id || orderEntity?.id;
    const linkedPayment = gatewayOrderId ? await PaymentModel.findOne({ orderId: gatewayOrderId }) : null;

    // 3. Business event processing
    if ((eventName === 'payment.captured' || eventName === 'order.paid') && linkedPayment) {
      const capturedPaymentId = paymentEntity?.id;
      if (linkedPayment.status !== PAYMENT_STATUS.PAID) {
        linkedPayment.status = PAYMENT_STATUS.PAID;
        if (capturedPaymentId) linkedPayment.paymentId = capturedPaymentId;
        await linkedPayment.save();
      }

      if (linkedPayment.bookingId) {
        const booking = await BookingModel.findByIdAndUpdate(
          linkedPayment.bookingId,
          { paymentStatus: PAYMENT_STATUS.PAID, status: BOOKING_STATUS.ACCEPTED },
          { new: true }
        );
        try {
          await NotificationService.send(
            linkedPayment.customerId.toString(),
            'Payment Successful',
            `Your payment of Rs ${linkedPayment.amount} for booking #${booking?.bookingNumber || 'BK-HUB'} was captured via Razorpay.`,
            'PAYMENT_SUCCESS',
            { bookingId: booking?._id?.toString(), gatewayPaymentId: capturedPaymentId }
          );
        } catch {
          // Non-blocking notification
        }
      }
    } else if (eventName === 'payment.failed' && linkedPayment && linkedPayment.status !== PAYMENT_STATUS.PAID) {
      linkedPayment.status = PAYMENT_STATUS.FAILED;
      if (paymentEntity?.id) linkedPayment.paymentId = paymentEntity.id;
      await linkedPayment.save();
    } else if (eventName === 'refund.processed') {
      try {
        if (refundEntity?.id) {
          const refDoc = await RefundRequestModel.findOne({
            $or: [{ gatewayRefundId: refundEntity.id }, { idempotencyKey: refundEntity.notes?.refundId }],
          });
          if (refDoc && refDoc.status !== REFUND_STATUS.PROCESSED) {
            refDoc.status = REFUND_STATUS.PROCESSED;
            refDoc.gatewayRefundId = refundEntity.id;
            refDoc.processedAt = new Date();
            refDoc.timeline.push({
              action: 'PROCESSED',
              details: `Webhook confirmed refund processed by gateway: ${refundEntity.id}`,
              timestamp: new Date(),
            });
            await refDoc.save();
          }
        }
      } catch (err: any) {
        console.warn('[PaymentService] Error handling refund.processed webhook:', err.message);
      }
    } else if (eventName === 'refund.failed') {
      try {
        if (refundEntity?.id) {
          const refDoc = await RefundRequestModel.findOne({ gatewayRefundId: refundEntity.id });
          if (refDoc && refDoc.status !== REFUND_STATUS.PROCESSED) {
            refDoc.status = REFUND_STATUS.FAILED;
            refDoc.failureReason = refundEntity.error_description || 'Refund failed at gateway.';
            refDoc.timeline.push({
              action: 'FAILED',
              details: `Webhook reported refund failure: ${refundEntity.error_description || 'Unknown gateway error'}`,
              timestamp: new Date(),
            });
            await refDoc.save();
          }
        }
      } catch (err: any) {
        console.warn('[PaymentService] Error handling refund.failed webhook:', err.message);
      }
    }

    // 4. Persist webhook event with idempotency key
    try {
      await PaymentTransactionModel.create({
        paymentId: linkedPayment?._id || new mongoose.Types.ObjectId(),
        event: eventName,
        idempotencyKey: eventId,
        rawPayload: eventPayload,
        status: 'PROCESSED',
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        return { status: 'already_processed' };
      }
      throw err;
    }

    return { status: 'processed' };
  }
}

export type RefundStatus =
  | 'REQUESTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'PROCESSING'
  | 'PROCESSED'
  | 'FAILED'
  | 'CANCELLED';

export type RefundReason =
  | 'SERVICE_CANCELLED'
  | 'SPECIALIST_NO_SHOW'
  | 'SERVICE_DEFECTIVE'
  | 'DUPLICATE_PAYMENT'
  | 'OVERCHARGED'
  | 'CUSTOMER_DISSATISFACTION'
  | 'SCHEDULE_CONFLICT'
  | 'OTHER';

export interface RefundTimelineItem {
  action: string;
  actorId?: string;
  actorRole?: string;
  actorName?: string;
  details?: string;
  timestamp: string;
}

export interface RefundInternalNote {
  authorId: string;
  authorName: string;
  note: string;
  createdAt: string;
}

export interface RefundRequest {
  _id: string;
  refundNumber: string;
  bookingId: {
    _id: string;
    bookingNumber: string;
    status: string;
    totalAmount: number;
    scheduledDate?: string;
  } | null;
  paymentId: {
    _id: string;
    orderId: string;
    paymentId?: string;
    amount: number;
    currency: string;
    status: string;
    gateway: string;
  } | null;
  customerId: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  } | null;
  ticketId?: string | null;
  originalAmount: number;
  alreadyRefundedAmount: number;
  remainingRefundableAmount: number;
  requestedAmount: number;
  approvedAmount?: number;
  currency: string;
  reason: RefundReason;
  customerNote?: string;
  status: RefundStatus;
  rejectionReason?: string;
  gatewayRefundId?: string;
  gatewayStatus?: string;
  failureReason?: string;
  idempotencyKey?: string;
  reviewedBy?: {
    _id: string;
    name: string;
    email: string;
  } | null;
  reviewedAt?: string;
  processedAt?: string;
  internalNotes?: RefundInternalNote[];
  timeline: RefundTimelineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface RefundSummaryData {
  total: number;
  requested: number;
  underReview: number;
  approved: number;
  processing: number;
  processed: number;
  failed: number;
  rejected: number;
  totalRefundedAmount: number;
}

export interface RefundFilterState {
  status: RefundStatus | 'ALL';
  reason: RefundReason | 'ALL';
  search: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const REFUND_REASON_LABELS: Record<RefundReason, string> = {
  SERVICE_CANCELLED: 'Service Cancelled within Window',
  SPECIALIST_NO_SHOW: 'Specialist Did Not Arrive (No-Show)',
  SERVICE_DEFECTIVE: 'Defective or Incomplete Execution',
  DUPLICATE_PAYMENT: 'Duplicate Payment / Double Charge',
  OVERCHARGED: 'Overcharged or Incorrect Invoice',
  CUSTOMER_DISSATISFACTION: 'Customer Dissatisfaction with Quality',
  SCHEDULE_CONFLICT: 'Provider Rescheduled Unacceptably',
  OTHER: 'Other Operational Grievance',
};

export const formatRefundCurrency = (amount: number, currency: string = 'INR'): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency || 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
};

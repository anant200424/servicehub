export const REFUND_STATUS = {
  REQUESTED: 'REQUESTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  PROCESSING: 'PROCESSING',
  PROCESSED: 'PROCESSED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
} as const;

export type RefundStatus = (typeof REFUND_STATUS)[keyof typeof REFUND_STATUS];

export const REFUND_REASONS = {
  SERVICE_CANCELLED: 'SERVICE_CANCELLED',
  SPECIALIST_NO_SHOW: 'SPECIALIST_NO_SHOW',
  SERVICE_DEFECTIVE: 'SERVICE_DEFECTIVE',
  DUPLICATE_PAYMENT: 'DUPLICATE_PAYMENT',
  OVERCHARGED: 'OVERCHARGED',
  CUSTOMER_DISSATISFACTION: 'CUSTOMER_DISSATISFACTION',
  SCHEDULE_CONFLICT: 'SCHEDULE_CONFLICT',
  OTHER: 'OTHER',
} as const;

export type RefundReason = (typeof REFUND_REASONS)[keyof typeof REFUND_REASONS];

export const REFUND_REASON_LABELS: Record<RefundReason, string> = {
  SERVICE_CANCELLED: 'Service Cancelled within Policy Window',
  SPECIALIST_NO_SHOW: 'Specialist Did Not Arrive (No-Show)',
  SERVICE_DEFECTIVE: 'Defective or Incomplete Execution',
  DUPLICATE_PAYMENT: 'Duplicate Payment / Double Charge',
  OVERCHARGED: 'Overcharged or Incorrect Invoice',
  CUSTOMER_DISSATISFACTION: 'Customer Dissatisfaction with Service Quality',
  SCHEDULE_CONFLICT: 'Provider Rescheduled Unacceptably',
  OTHER: 'Other Operational Grievance',
};

export const REFUND_SLA = {
  REVIEW_TIMEOUT_HOURS: 24,
  MAX_REFUND_WINDOW_DAYS: 30,
} as const;

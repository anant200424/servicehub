/**
 * ServiceHub Enterprise SLA & Operational Alert Definitions
 * Single authoritative source of truth for platform operational thresholds.
 */

export const SLA_CONFIG = {
  // Booking acceptance: Time allowed for a specialist to accept a pending booking before breach
  BOOKING_ACCEPTANCE_TIMEOUT_MINS: 30,
  BOOKING_ACCEPTANCE_CRITICAL_MINS: 60,

  // Booking dispatch lead: Booking within this timeframe must have confirmed assignment
  BOOKING_DISPATCH_LEAD_HOURS: 2,

  // Payment capture & verification: Time allowed for a pending payment order before flagging
  PAYMENT_VERIFICATION_TIMEOUT_MINS: 15,

  // KYC compliance review: Time allowed for admin/ops to review pending provider documents
  KYC_REVIEW_TIMEOUT_HOURS: 24,

  // Provider on-site response: Max delay allowed when provider is marked ON_THE_WAY
  PROVIDER_TRANSIT_MAX_MINS: 45,

  // Urgent Support Ticket response SLA
  SUPPORT_TICKET_TIMEOUT_HOURS: 2,

  // Refund review SLA: Time allowed for admin/ops to review pending refund requests
  REFUND_REVIEW_TIMEOUT_HOURS: 24,
} as const;

export const ALERT_TYPES = {
  BOOKING_ACCEPTANCE_BREACH: 'BOOKING_ACCEPTANCE_BREACH',
  BOOKING_DISPATCH_AT_RISK: 'BOOKING_DISPATCH_AT_RISK',
  PAYMENT_CAPTURE_FAILED: 'PAYMENT_CAPTURE_FAILED',
  PAYMENT_VERIFICATION_STALE: 'PAYMENT_VERIFICATION_STALE',
  KYC_COMPLIANCE_OVERDUE: 'KYC_COMPLIANCE_OVERDUE',
  PROVIDER_SUSPENDED_WITH_BOOKINGS: 'PROVIDER_SUSPENDED_WITH_BOOKINGS',
  SUPPORT_TICKET_BREACH: 'SUPPORT_TICKET_BREACH',
  REFUND_REVIEW_OVERDUE: 'REFUND_REVIEW_OVERDUE',
  REFUND_GATEWAY_FAILED: 'REFUND_GATEWAY_FAILED',
} as const;

export type AlertType = (typeof ALERT_TYPES)[keyof typeof ALERT_TYPES];

export const ALERT_SEVERITY = {
  CRITICAL: 'CRITICAL',
  WARNING: 'WARNING',
  INFO: 'INFO',
} as const;

export type AlertSeverity = (typeof ALERT_SEVERITY)[keyof typeof ALERT_SEVERITY];

export const ALERT_STATUS = {
  OPEN: 'OPEN',
  ACKNOWLEDGED: 'ACKNOWLEDGED',
  RESOLVED: 'RESOLVED',
} as const;

export type AlertStatus = (typeof ALERT_STATUS)[keyof typeof ALERT_STATUS];

export const ENTITY_TYPES = {
  BOOKING: 'BOOKING',
  PROVIDER: 'PROVIDER',
  PAYMENT: 'PAYMENT',
  KYC: 'KYC',
  SUPPORT_TICKET: 'SUPPORT_TICKET',
  REFUND_REQUEST: 'REFUND_REQUEST',
} as const;

export type EntityType = (typeof ENTITY_TYPES)[keyof typeof ENTITY_TYPES];

/**
 * ServiceHub Enterprise Support & Ticket Management Definitions
 * Authoritative constants for support categories, priorities, and lifecycles.
 */

export const TICKET_CATEGORIES = {
  BOOKING: 'BOOKING',
  PAYMENT: 'PAYMENT',
  PROVIDER: 'PROVIDER',
  SERVICE_QUALITY: 'SERVICE_QUALITY',
  CANCELLATION: 'CANCELLATION',
  REFUND: 'REFUND',
  KYC: 'KYC',
  ACCOUNT: 'ACCOUNT',
  TECHNICAL: 'TECHNICAL',
  OTHER: 'OTHER',
} as const;

export type TicketCategory = (typeof TICKET_CATEGORIES)[keyof typeof TICKET_CATEGORIES];

export const TICKET_PRIORITIES = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

export type TicketPriority = (typeof TICKET_PRIORITIES)[keyof typeof TICKET_PRIORITIES];

export const TICKET_STATUSES = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  WAITING_FOR_CUSTOMER: 'WAITING_FOR_CUSTOMER',
  WAITING_FOR_PROVIDER: 'WAITING_FOR_PROVIDER',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
} as const;

export type TicketStatus = (typeof TICKET_STATUSES)[keyof typeof TICKET_STATUSES];

export const TICKET_SLA_HOURS: Record<TicketPriority, number> = {
  URGENT: 2,
  HIGH: 6,
  MEDIUM: 24,
  LOW: 48,
};

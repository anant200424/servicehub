export type TicketCategory =
  | 'BOOKING'
  | 'PAYMENT'
  | 'PROVIDER'
  | 'SERVICE_QUALITY'
  | 'CANCELLATION'
  | 'REFUND'
  | 'KYC'
  | 'ACCOUNT'
  | 'TECHNICAL'
  | 'OTHER';

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type TicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_CUSTOMER'
  | 'WAITING_FOR_PROVIDER'
  | 'RESOLVED'
  | 'CLOSED';

export interface TicketMessage {
  _id?: string;
  senderId?: string;
  senderRole?: string;
  senderName?: string;
  message: string;
  isInternal: boolean;
  attachments?: string[];
  createdAt: string;
}

export interface TicketActivity {
  _id?: string;
  actorId?: string;
  actorRole?: string;
  actorName?: string;
  action:
    | 'CREATED'
    | 'ASSIGNED'
    | 'STATUS_CHANGED'
    | 'PRIORITY_CHANGED'
    | 'REPLIED'
    | 'NOTE_ADDED'
    | 'RESOLVED'
    | 'CLOSED'
    | string;
  details?: string;
  createdAt?: string;
  timestamp?: string;
}

export interface SupportTicket {
  _id: string;
  id?: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  customerId?: any;
  providerId?: any;
  createdBy?: any;
  createdByRole?: string;
  assignedTo?: any;
  bookingId?: any;
  paymentId?: any;
  messages: TicketMessage[];
  activityTimeline?: TicketActivity[];
  activity?: TicketActivity[];
  attachments?: string[];
  lastResponseAt?: string;
  resolvedAt?: string;
  resolvedBy?: any;
  resolutionNotes?: string;
  closedAt?: string;
  closedBy?: any;
  createdAt: string;
  updatedAt: string;
}

export interface SupportSummaryData {
  total: number;
  open: number;
  inProgress: number;
  urgent: number;
  unassigned: number;
  waiting: number;
  resolvedToday: number;
}

export const STATUS_CONFIG: Record<TicketStatus, { label: string; bg: string; text: string }> = {
  OPEN: { label: 'Open', bg: '#EFF6FF', text: '#1D4ED8' },
  IN_PROGRESS: { label: 'In Progress', bg: '#FDF4FF', text: '#A21CAF' },
  WAITING_FOR_CUSTOMER: { label: 'Waiting for Customer', bg: '#FFFBEB', text: '#B45309' },
  WAITING_FOR_PROVIDER: { label: 'Waiting for Provider', bg: '#FFF7ED', text: '#C2410C' },
  RESOLVED: { label: 'Resolved', bg: '#ECFDF5', text: '#047857' },
  CLOSED: { label: 'Closed', bg: '#F1F5F9', text: '#475569' },
};

export const PRIORITY_CONFIG: Record<TicketPriority, { label: string; bg: string; text: string }> = {
  LOW: { label: 'Low', bg: '#F1F5F9', text: '#475569' },
  MEDIUM: { label: 'Medium', bg: '#EFF6FF', text: '#1D4ED8' },
  HIGH: { label: 'High', bg: '#FFF7ED', text: '#C2410C' },
  URGENT: { label: 'Urgent', bg: '#FEF2F2', text: '#DC2626' },
};

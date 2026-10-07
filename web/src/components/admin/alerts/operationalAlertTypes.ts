export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO';
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
export type EntityType = 'BOOKING' | 'PROVIDER' | 'PAYMENT' | 'KYC';
export type AlertType =
  | 'BOOKING_ACCEPTANCE_BREACH'
  | 'BOOKING_DISPATCH_AT_RISK'
  | 'PAYMENT_CAPTURE_FAILED'
  | 'PAYMENT_VERIFICATION_STALE'
  | 'KYC_COMPLIANCE_OVERDUE'
  | 'PROVIDER_SUSPENDED_WITH_BOOKINGS';

export interface OperationalAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string;
  entityType: EntityType;
  entityId: string;
  dedupKey: string;
  bookingId?: any;
  providerId?: any;
  customerId?: any;
  metadata?: Record<string, any>;
  triggeredAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: any;
  resolvedAt?: string;
  resolvedBy?: any;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OperationalAlertSummaryData {
  total: number;
  open: number;
  critical: number;
  warning: number;
  info: number;
  acknowledged: number;
  resolvedToday: number;
  slaBreachRate: number;
}

export interface AlertFilterState {
  status: AlertStatus | 'ALL';
  severity: AlertSeverity | 'ALL';
  entityType: EntityType | 'ALL';
  search: string;
}

/**
 * Returns a human-readable operational age (e.g., "4m", "22m", "2h 15m", "3d 5h")
 */
export function formatAlertAge(dateString: string): string {
  if (!dateString) return '—';
  const triggered = new Date(dateString).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - triggered);

  const mins = Math.floor(diffMs / (60 * 1000));
  if (mins < 1) return '< 1m';
  if (mins < 60) return `${mins}m`;

  const hours = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  if (hours < 24) {
    return remainingMins > 0 ? `${hours}h ${remainingMins}m` : `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
}

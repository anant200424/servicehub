export type PerformanceScoreStatus =
  | 'EXCELLENT'
  | 'GOOD'
  | 'FAIR'
  | 'POOR'
  | 'INSUFFICIENT_DATA';

export interface PerformanceScoreBreakdown {
  acceptanceScore: number;
  completionScore: number;
  ratingScore: number;
  slaScore: number;
  cancellationScore: number;
  complaintsPenalty: number;
  totalScore: number;
  status: PerformanceScoreStatus;
  isLowVolume: boolean;
  positiveFactors: string[];
  riskFactors: string[];
}

export interface ProviderPerformanceProfile {
  providerId: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  isOnline: boolean;
  verificationStatus: string;
  experienceYears: number;
  totalAssigned: number;
  totalAccepted: number;
  totalCompleted: number;
  totalCancelled: number;
  acceptanceRate: number;
  completionRate: number;
  cancellationRate: number;
  averageRating: number;
  reviewCount: number;
  slaComplianceRate: number;
  slaBreachesCount: number;
  complaintCount: number;
  isLowVolume: boolean;
  scoreBreakdown: PerformanceScoreBreakdown;
  performanceScore: number;
  scoreStatus: PerformanceScoreStatus;
  needsAttention: boolean;
  attentionReasons: string[];
  recentReviews?: Array<{
    id: string;
    bookingId?: string;
    rating: number;
    comment: string;
    createdAt: string;
    customerName?: string;
  }>;
  recentAlerts?: Array<{
    id: string;
    alertType: string;
    severity: string;
    status: string;
    title: string;
    createdAt: string;
  }>;
}

export interface PerformanceOverviewKPIs {
  totalActiveProviders: number;
  averageRating: number;
  averageAcceptanceRate: number;
  averageCompletionRate: number;
  averageCancellationRate: number;
  averageSlaComplianceRate: number;
  needsAttentionCount: number;
  totalComplaints: number;
}

export interface PerformanceTrendPoint {
  date: string;
  weekStart: string;
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  completionRate: number;
  averageRating: number;
  slaComplianceRate: number;
  slaBreaches: number;
}

export interface PerformanceFilterState {
  timeframe: string;
  city: string;
  scoreStatus: string;
  search: string;
  needsAttentionOnly: boolean;
  minRating?: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

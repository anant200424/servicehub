/**
 * ServiceHub Enterprise Provider Performance & Quality Management Definitions
 * Authoritative constants, explicit scoring thresholds, and explainable baselines.
 */

export const PERFORMANCE_SCORE_STATUS = {
  EXCELLENT: 'EXCELLENT',
  GOOD: 'GOOD',
  AVERAGE: 'AVERAGE',
  NEEDS_ATTENTION: 'NEEDS_ATTENTION',
  INSUFFICIENT_DATA: 'INSUFFICIENT_DATA',
} as const;

export type PerformanceScoreStatus =
  (typeof PERFORMANCE_SCORE_STATUS)[keyof typeof PERFORMANCE_SCORE_STATUS];

export const PERFORMANCE_THRESHOLDS = {
  // Low-volume provider protection threshold
  MIN_COMPLETED_FOR_SCORE: 3,
  MIN_REVIEWS_FOR_RATING_ALERT: 2,

  // Score tiers
  EXCELLENT_MIN_SCORE: 85,
  GOOD_MIN_SCORE: 70,
  AVERAGE_MIN_SCORE: 55,

  // Operational Attention Triggers
  MAX_ACCEPTABLE_CANCELLATION_RATE: 15, // percent
  MIN_ACCEPTABLE_RATING: 3.8, // out of 5.0
  MIN_ACCEPTABLE_SLA_COMPLIANCE: 80, // percent
  MAX_TOLERABLE_COMPLAINTS: 1, // >= 2 complaints flags attention
  MIN_ACCEPTABLE_COMPLETION_RATE: 70, // percent
} as const;

export const PERFORMANCE_WEIGHTS = {
  RATING_MAX_PTS: 25,
  COMPLETION_MAX_PTS: 25,
  ACCEPTANCE_MAX_PTS: 20,
  SLA_MAX_PTS: 20,
  CANCELLATION_RETENTION_MAX_PTS: 10,
  COMPLAINT_PENALTY_PER_ITEM: 3,
  MAX_COMPLAINT_PENALTY: 15,
} as const;

export const TIMEFRAME_OPTIONS = {
  DAYS_7: '7_DAYS',
  DAYS_30: '30_DAYS',
  DAYS_90: '90_DAYS',
  ALL: 'ALL',
} as const;

export type PerformanceTimeframe =
  (typeof TIMEFRAME_OPTIONS)[keyof typeof TIMEFRAME_OPTIONS];

export interface AnalyticsClient {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpend: number;
  favoriteCategory: string;
  status: string;
  lastActive: string;
  verified: boolean;
  avatar: string;
}

export type AnalyticsClientItem = AnalyticsClient;

export interface AnalyticsVendor {
  id: string;
  name: string;
  email: string;
  trade: string;
  rating: number;
  reviewsCount: number;
  completedJobs: number;
  totalPayout: number;
  onTimeSla: string;
  escrowCleared: string;
  status: string;
  avatar: string;
}

export type AnalyticsVendorItem = AnalyticsVendor;

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  orders: number;
  growth: string;
  prevRevenue: number;
}

export interface AnalyticsCategoryItem {
  name: string;
  percentage: number;
  amount: number;
  color: string;
  orders: number;
}

export interface AnalyticsCityItem {
  city: string;
  revenue: string;
  percentage: number;
  growth: string;
}

export interface AnalyticsFunnelStep {
  label: string;
  count: string;
  rate: string;
  color: string;
}

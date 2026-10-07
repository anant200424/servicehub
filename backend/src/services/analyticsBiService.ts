import mongoose from 'mongoose';
import { BookingModel } from '../models/Booking.js';
import { PaymentModel } from '../models/Payment.js';
import { RefundRequestModel } from '../models/RefundRequest.js';
import { ProviderModel } from '../models/Provider.js';
import { UserModel } from '../models/User.js';
import { CategoryModel } from '../models/Category.js';

export interface IAnalyticsOverview {
  timeframe: string;
  financials: {
    grossPaymentVolume: number;
    successfulPaymentsCount: number;
    totalRefundsValue: number;
    completedRefundsCount: number;
    netBusinessVolume: number;
  };
  bookingMetrics: {
    totalBookings: number;
    completedBookings: number;
    cancelledBookings: number;
    completionRate: number;
    cancellationRate: number;
  };
  monthlyTrends: Array<{
    month: string;
    revenue: number;
    bookings: number;
  }>;
  categoryDistribution: Array<{
    name: string;
    amount: number;
    percentage: number;
    orders: number;
    color: string;
  }>;
  geographicDistribution: Array<{
    city: string;
    revenue: number;
    orders: number;
    percentage: number;
  }>;
  topClients: Array<{
    id: string;
    name: string;
    email: string;
    totalOrders: number;
    totalSpend: number;
    status: string;
  }>;
}

const CATEGORY_COLORS = ['#0284C7', '#10B981', '#F59E0B', '#E11D48', '#8B5CF6', '#EC4899'];

export class AnalyticsBiService {
  public static async getOverview(timeframe = '12M'): Promise<IAnalyticsOverview> {
    const now = new Date();
    let startDate = new Date();

    if (timeframe === '7D') {
      startDate.setDate(now.getDate() - 7);
    } else if (timeframe === '30D') {
      startDate.setDate(now.getDate() - 30);
    } else if (timeframe === '90D') {
      startDate.setDate(now.getDate() - 90);
    } else {
      // 12M default
      startDate.setMonth(now.getMonth() - 12);
    }

    // 1. Authoritative Financials (Paid Payments & Processed Refunds)
    const [paymentsAgg, refundsAgg, bookingsCountAgg] = await Promise.all([
      PaymentModel.aggregate([
        { $match: { status: 'PAID', createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: null,
            totalGross: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),
      RefundRequestModel.aggregate([
        {
          $match: {
            status: { $in: ['APPROVED', 'PROCESSED'] },
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: null,
            totalRefunds: { $sum: { $ifNull: ['$approvedAmount', '$requestedAmount'] } },
            count: { $sum: 1 },
          },
        },
      ]),
      BookingModel.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const grossPaymentVolume = paymentsAgg.length > 0 ? paymentsAgg[0].totalGross : 0;
    const successfulPaymentsCount = paymentsAgg.length > 0 ? paymentsAgg[0].count : 0;
    const totalRefundsValue = refundsAgg.length > 0 ? refundsAgg[0].totalRefunds : 0;
    const completedRefundsCount = refundsAgg.length > 0 ? refundsAgg[0].count : 0;
    const netBusinessVolume = Math.max(0, grossPaymentVolume - totalRefundsValue);

    let totalBookings = 0;
    let completedBookings = 0;
    let cancelledBookings = 0;

    for (const b of bookingsCountAgg) {
      totalBookings += b.count;
      if (b._id === 'COMPLETED') completedBookings = b.count;
      if (b._id === 'CANCELLED') cancelledBookings = b.count;
    }

    const completionRate = totalBookings > 0
      ? Math.round((completedBookings / totalBookings) * 1000) / 10
      : 0;
    const cancellationRate = totalBookings > 0
      ? Math.round((cancelledBookings / totalBookings) * 1000) / 10
      : 0;

    // 2. Real Monthly Trends from MongoDB
    const [monthlyRevenueAgg, monthlyBookingsAgg] = await Promise.all([
      PaymentModel.aggregate([
        { $match: { status: 'PAID', createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            revenue: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      BookingModel.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            bookings: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trendMap = new Map<string, { revenue: number; bookings: number }>();

    for (const rev of monthlyRevenueAgg) {
      const label = `${monthNames[rev._id.month - 1]} ${String(rev._id.year).slice(-2)}`;
      trendMap.set(label, { revenue: rev.revenue, bookings: 0 });
    }

    for (const b of monthlyBookingsAgg) {
      const label = `${monthNames[b._id.month - 1]} ${String(b._id.year).slice(-2)}`;
      const entry = trendMap.get(label) || { revenue: 0, bookings: 0 };
      entry.bookings = b.bookings;
      trendMap.set(label, entry);
    }

    const monthlyTrends = Array.from(trendMap.entries()).map(([month, data]) => ({
      month,
      revenue: data.revenue,
      bookings: data.bookings,
    }));

    // 3. Real Category Distribution
    const categoryAgg = await BookingModel.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $lookup: {
          from: 'services',
          localField: 'serviceId',
          foreignField: '_id',
          as: 'service',
        },
      },
      { $unwind: '$service' },
      {
        $lookup: {
          from: 'categories',
          localField: 'service.categoryId',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category.name',
          amount: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { amount: -1 } },
    ]);

    const totalCategoryAmount = categoryAgg.reduce((acc, curr) => acc + curr.amount, 0);
    const categoryDistribution = categoryAgg.map((cat, idx) => ({
      name: cat._id || 'General Service',
      amount: cat.amount,
      orders: cat.orders,
      percentage: totalCategoryAmount > 0
        ? Math.round((cat.amount / totalCategoryAmount) * 100)
        : 0,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }));

    // 4. Real Geographic Distribution (Provider / Address City)
    const geoAgg = await BookingModel.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $lookup: {
          from: 'addresses',
          localField: 'addressId',
          foreignField: '_id',
          as: 'address',
        },
      },
      { $unwind: { path: '$address', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$address.city', 'Metro'] },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 6 },
    ]);

    const totalGeoRevenue = geoAgg.reduce((acc, curr) => acc + curr.revenue, 0);
    const geographicDistribution = geoAgg.map((g) => ({
      city: g._id || 'Metro City',
      revenue: g.revenue,
      orders: g.orders,
      percentage: totalGeoRevenue > 0
        ? Math.round((g.revenue / totalGeoRevenue) * 100)
        : 0,
    }));

    // 5. Real Top Client Cohorts
    const topClientsAgg = await BookingModel.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$customerId',
          totalOrders: { $sum: 1 },
          totalSpend: { $sum: '$totalAmount' },
        },
      },
      { $sort: { totalSpend: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
    ]);

    const topClients = topClientsAgg.map((c) => ({
      id: c._id.toString(),
      name: `${c.user.firstName || 'Client'} ${c.user.lastName || ''}`.trim(),
      email: c.user.email,
      totalOrders: c.totalOrders,
      totalSpend: c.totalSpend,
      status: c.totalOrders >= 5 ? 'VIP Customer' : 'Active Client',
    }));

    return {
      timeframe,
      financials: {
        grossPaymentVolume,
        successfulPaymentsCount,
        totalRefundsValue,
        completedRefundsCount,
        netBusinessVolume,
      },
      bookingMetrics: {
        totalBookings,
        completedBookings,
        cancelledBookings,
        completionRate,
        cancellationRate,
      },
      monthlyTrends,
      categoryDistribution,
      geographicDistribution,
      topClients,
    };
  }
}

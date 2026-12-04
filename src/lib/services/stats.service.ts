import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";
import { RevenueEntry } from "@/models/RevenueEntry";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntry.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result[0]?.total ?? 0;
}

export async function getAdminStats() {
  await connectToDatabase();
  const now = new Date();
  const ranges = getRevenueDateRanges(now);

  const sevenDaysAgo = new Date(ranges.today.start);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    statusCounts,
    totalProducts,
    totalCustomers,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    thisMonthRevenue,
    totalRevenueAgg,
    dailyRevenueAgg,
    topSellingAgg,
    recentOrdersDocs,
    lowStockDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    sumRevenueInRange(
      ranges.today.start,
      new Date(ranges.today.end.getTime() + 1000)
    ),
    sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end),
    sumRevenueInRange(
      ranges.thisWeek.start,
      new Date(ranges.thisWeek.end.getTime() + 1000)
    ),
    sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end),
    sumRevenueInRange(
      ranges.thisMonth.start,
      new Date(ranges.thisMonth.end.getTime() + 1000)
    ),
    RevenueEntry.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    RevenueEntry.aggregate<{ _id: string; total: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate<{
      _id: string;
      name: string;
      unitsSold: number;
      revenue: number;
    }>([
      {
        $match: {
          status: { $nin: ["CANCELLED", "REJECTED", "RETURNED"] },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: { $toString: "$items.product" },
          name: { $first: "$items.name" },
          unitsSold: { $sum: "$items.quantity" },
          revenue: {
            $sum: { $multiply: ["$items.price", "$items.quantity"] },
          },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(10)
      .lean(),
  ]);

  const countsMap = new Map(statusCounts.map((s) => [s._id, s.count]));
  const totalOrders = statusCounts.reduce((acc, s) => acc + s.count, 0);

  // Build continuous 7-day series
  const dailyMap = new Map(dailyRevenueAgg.map((d) => [d._id, d.total]));
  const dailyRevenue: { date: string; label: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(ranges.today.start);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    dailyRevenue.push({
      date: iso,
      label,
      amount: dailyMap.get(iso) ?? 0,
    });
  }

  return {
    orders: {
      total: totalOrders,
      pending: countsMap.get("PENDING") ?? 0,
      inProgress:
        (countsMap.get("CONFIRMED") ?? 0) + (countsMap.get("SHIPPED") ?? 0),
      delivered: countsMap.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (countsMap.get("CANCELLED") ?? 0) + (countsMap.get("REJECTED") ?? 0),
      returnRequests: countsMap.get("RETURN_REQUESTED") ?? 0,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      thisMonth: thisMonthRevenue,
      total: totalRevenueAgg[0]?.total ?? 0,
    },
    dailyRevenue,
    topSellingProducts: topSellingAgg,
    counts: {
      totalProducts,
      totalCustomers,
    },
    recentOrders: recentOrdersDocs.map((d) =>
      serializeOrder(d as unknown as Record<string, unknown>)
    ),
    lowStockProducts: lowStockDocs.map((d) =>
      serializeProduct(d as unknown as Record<string, unknown>)
    ),
  };
}

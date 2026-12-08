import { Suspense } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  DollarSign,
  Package,
  Plus,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { getAdminStats } from "@/lib/services/stats.service";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function DashboardContent() {
  const stats = await getAdminStats();
  const maxDaily = Math.max(
    1,
    ...stats.dailyRevenue.map((d) => Math.max(0, d.amount))
  );

  return (
    <div className="space-y-8">
      {/* Revenue Ledger Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Revenue Ledger (Delivered Sales minus Refunds)
          </h2>
          <span className="text-xs font-medium text-slate-400">
            COD Ledger &bull; Real-time
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>Today</span>
              <DollarSign className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-black text-emerald-800">
              {formatCurrency(stats.revenue.today)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Yesterday</p>
            <p className="mt-2 text-2xl font-black text-slate-900">
              {formatCurrency(stats.revenue.yesterday)}
            </p>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-700">
              <span>This Week</span>
              <TrendingUp className="h-4 w-4" />
            </div>
            <p className="mt-2 text-2xl font-black text-indigo-800">
              {formatCurrency(stats.revenue.thisWeek)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">Last Week</p>
            <p className="mt-2 text-2xl font-black text-slate-900">
              {formatCurrency(stats.revenue.lastWeek)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">This Month</p>
            <p className="mt-2 text-2xl font-black text-slate-900">
              {formatCurrency(stats.revenue.thisMonth)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-900 bg-slate-950 p-4 text-white shadow-sm">
            <p className="text-xs font-semibold text-slate-300">
              All-Time Net
            </p>
            <p className="mt-2 text-2xl font-black text-emerald-400">
              {formatCurrency(stats.revenue.total)}
            </p>
          </div>
        </div>
      </section>

      {/* 7-Day Revenue Chart + Top Selling Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-6">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                Last 7 Days Revenue
              </h2>
            </div>
            <span className="text-xs text-slate-400">Daily Net Sales</span>
          </div>

          <div className="flex h-48 items-end justify-between gap-3 border-b border-slate-100 pb-2">
            {stats.dailyRevenue.map((day) => {
              const heightPct =
                day.amount > 0
                  ? Math.max(8, Math.round((day.amount / maxDaily) * 100))
                  : 4;
              return (
                <div
                  key={day.date}
                  className="group flex flex-1 flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[10px] font-semibold text-slate-500 opacity-0 transition-opacity group-hover:opacity-100">
                    {formatCurrency(day.amount)}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    title={`${day.date}: ${formatCurrency(day.amount)}`}
                    className={`w-full max-w-[44px] rounded-t-lg transition-all ${
                      day.amount > 0
                        ? "bg-indigo-600 group-hover:bg-emerald-500"
                        : "bg-slate-100"
                    }`}
                  />
                  <span className="text-xs font-medium text-slate-600">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <h2 className="text-base font-bold text-slate-900">
              Top-Selling Gear
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Catalog
            </Link>
          </div>

          {stats.topSellingProducts.length === 0 ? (
            <p className="text-sm text-slate-500">
              No sales data recorded yet. Place an order to see top products.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {stats.topSellingProducts.map((item, index) => (
                <li
                  key={item._id}
                  className="flex items-center justify-between py-2.5 gap-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">
                      #{index + 1} {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.unitsSold} units sold
                    </p>
                  </div>
                  <span className="shrink-0 font-bold text-emerald-700">
                    {formatCurrency(item.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Order & Store Statistics */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Order &amp; Store Overview
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Total Orders</span>
              <ShoppingCart className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-1 text-2xl font-black text-slate-900">
              {stats.orders.total}
            </p>
          </div>

          <Link
            href="/admin/orders?status=PENDING"
            className="rounded-xl border border-amber-200 bg-amber-50 p-4 shadow-sm hover:border-amber-400 transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
              <span>Pending Orders</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <p className="mt-1 text-2xl font-black text-amber-900">
              {stats.orders.pending}
            </p>
          </Link>

          <Link
            href="/admin/orders?status=CONFIRMED"
            className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm hover:border-blue-400 transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
              <span>Confirmed / Shipped</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <p className="mt-1 text-2xl font-black text-blue-900">
              {stats.orders.inProgress}
            </p>
          </Link>

          <Link
            href="/admin/orders?status=DELIVERED"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm hover:border-emerald-400 transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
              <span>Delivered</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <p className="mt-1 text-2xl font-black text-emerald-900">
              {stats.orders.delivered}
            </p>
          </Link>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs text-slate-500">Cancelled / Rejected</p>
            <p className="mt-1 text-2xl font-black text-slate-900">
              {stats.orders.cancelledOrRejected}
            </p>
          </div>

          <Link
            href="/admin/orders?status=RETURN_REQUESTED"
            className="rounded-xl border border-orange-200 bg-orange-50 p-4 shadow-sm hover:border-orange-400 transition-colors"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-orange-800">
              <span>Return Requests</span>
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <p className="mt-1 text-2xl font-black text-orange-900">
              {stats.orders.returnRequests}
            </p>
          </Link>

          <Link
            href="/admin/products"
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-400 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Active Products</span>
              <Package className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-1 text-2xl font-black text-slate-900">
              {stats.counts.totalProducts}
            </p>
          </Link>

          <Link
            href="/admin/users"
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-400 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Total Customers</span>
              <Users className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-1 text-2xl font-black text-slate-900">
              {stats.counts.totalCustomers}
            </p>
          </Link>
        </div>
      </section>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link
              href="/admin/orders?status=ALL"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="pb-2">Order</th>
                    <th className="pb-2">Customer</th>
                    <th className="pb-2">Date</th>
                    <th className="pb-2">Total</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => {
                    const customerName =
                      typeof order.user === "object"
                        ? order.user.name
                        : "Customer";
                    return (
                      <tr key={order._id} className="hover:bg-slate-50">
                        <td className="py-2.5 font-semibold">
                          <Link
                            href={`/admin/orders/${order._id}`}
                            className="text-indigo-700 hover:underline"
                          >
                            {order.orderNumber}
                          </Link>
                        </td>
                        <td className="py-2.5 text-slate-600">{customerName}</td>
                        <td className="py-2.5 text-slate-500 text-xs">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="py-2.5 font-semibold">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                              ORDER_STATUS_COLORS[order.status]
                            }`}
                          >
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4">
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <h2 className="text-base font-bold text-slate-900">
                Low Stock (&le; 5)
              </h2>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">All products well stocked.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {stats.lowStockProducts.map((p) => (
                <li
                  key={p._id}
                  className="flex items-center justify-between py-2.5 gap-2"
                >
                  <Link
                    href={`/admin/products/${p._id}/edit`}
                    className="truncate font-medium text-slate-800 hover:text-indigo-600"
                  >
                    {p.name}
                  </Link>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                      p.stock === 0
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Athletix Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Monitor store revenue, order fulfillment, and inventory health.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/orders?status=PENDING"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Pending Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-xl bg-slate-200" />
        }
      >
        <DashboardContent />
      </Suspense>
    </div>
  );
}

import Link from "next/link";
import { listAdminOrders } from "@/lib/services/order.service";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_TABS = [
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const sp = await searchParams;
  // Opens on PENDING by default per G3
  const status = sp.status ?? "PENDING";
  const search = sp.search ?? "";
  const page = sp.page ? Math.max(1, Number(sp.page)) : 1;

  const { orders, total, totalPages } = await listAdminOrders({
    status,
    search,
    page,
    limit: 15,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Order Management
          </h1>
          <p className="text-sm text-slate-500">{total} orders matching filter</p>
        </div>

        <form method="GET" action="/admin/orders" className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Order # or customer email..."
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-indigo-600 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </form>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/orders?status=${tab.key}${
              search ? `&search=${encodeURIComponent(search)}` : ""
            }`}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              status === tab.key
                ? "bg-indigo-950 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-slate-500"
                >
                  No orders found for this filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const customer =
                  typeof order.user === "object"
                    ? `${order.user.name} (${order.user.email})`
                    : "Customer";
                return (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{customer}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {order.items.reduce((s, i) => s + i.quantity, 0)}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          ORDER_STATUS_COLORS[order.status]
                        }`}
                      >
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="rounded-md bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/admin/orders?status=${status}&page=${page - 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              Previous
            </Link>
          )}
          <span className="text-xs text-slate-500">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/admin/orders?status=${status}&page=${page + 1}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

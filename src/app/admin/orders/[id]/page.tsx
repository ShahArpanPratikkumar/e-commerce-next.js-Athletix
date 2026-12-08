import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { OrderStatusActions } from "@/components/orders/OrderStatusActions";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  const order = await getOrderById(id, { id: admin.id, role: "ADMIN" });
  if (!order) {
    notFound();
  }

  const customer =
    typeof order.user === "object"
      ? order.user
      : { name: "Customer", email: "" };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            &larr; Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)} &bull; Customer:{" "}
            <span className="font-semibold text-slate-800">
              {customer.name}
            </span>{" "}
            ({customer.email})
          </p>
        </div>

        <span
          className={`rounded-full border px-3.5 py-1.5 text-xs font-bold ${
            ORDER_STATUS_COLORS[order.status]
          }`}
        >
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      {/* Admin Status Transition Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Update Order Status
        </h2>
        <OrderStatusActions
          orderId={order._id}
          currentStatus={order.status}
          role="ADMIN"
          deliveredAt={order.deliveredAt}
        />
        {(order.status === "CANCELLED" ||
          order.status === "REJECTED" ||
          order.status === "RETURNED" ||
          order.status === "RETURN_REJECTED") && (
          <p className="text-xs text-slate-500">
            This order is in a terminal status. No further transitions are
            allowed.
          </p>
        )}
      </div>

      {/* Items */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Order Items</h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {item.name}
                </p>
                <p className="text-xs text-slate-500">
                  {item.variant} &bull; Qty: {item.quantity} &times;{" "}
                  {formatCurrency(item.price)}
                </p>
              </div>
              <p className="text-sm font-bold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 pt-3 text-sm space-y-1">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>
              {order.shippingFee === 0
                ? "Free"
                : formatCurrency(order.shippingFee)}
            </span>
          </div>
          <div className="flex justify-between pt-2 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-1.5 text-sm">
          <h2 className="text-base font-bold text-slate-900">
            Shipping Address
          </h2>
          <p className="font-semibold">{order.shippingAddress.fullName}</p>
          <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
          <p className="text-slate-600">
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="text-slate-600">Phone: {order.shippingAddress.phone}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Status History
          </h2>
          <ol className="space-y-3 border-l-2 border-indigo-200 pl-4">
            {order.statusHistory.map((h, i) => (
              <li key={i} className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900">
                  {ORDER_STATUS_LABELS[h.status]} ({h.role})
                </p>
                {h.note && <p className="text-xs text-slate-600">{h.note}</p>}
                <p className="text-[11px] text-slate-400">
                  {formatDateTime(h.changedAt)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import {
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from "@/lib/order-status";
import { OrderStatusActions } from "@/components/orders/OrderStatusActions";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/orders");
  const { id } = await params;

  const order = await getOrderById(id, { id: user.id, role: user.role });
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <Link
            href="/orders"
            className="text-xs font-medium text-sky-700 hover:underline"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {formatDateTime(order.createdAt)} &bull; Cash on Delivery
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

      {/* User Actions: Cancel (PENDING/CONFIRMED) or Request Return (DELIVERED within 7 days) */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Available Actions
        </h2>
        <OrderStatusActions
          orderId={order._id}
          currentStatus={order.status}
          role="USER"
          deliveredAt={order.deliveredAt}
        />
        {order.status !== "PENDING" &&
          order.status !== "CONFIRMED" &&
          order.status !== "DELIVERED" && (
            <p className="text-xs text-slate-500">
              No actions available for this order status.
            </p>
          )}
      </div>

      {/* Items */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Items</h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-4 py-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1">
                <Link
                  href={`/products/${item.product}`}
                  className="text-sm font-semibold text-slate-900 hover:text-sky-700"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-slate-500">
                  Variant: {item.variant} &bull; Qty: {item.quantity}
                </p>
              </div>
              <p className="text-sm font-bold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping Fee</span>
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

      {/* Shipping & Timeline */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-2 text-sm">
          <h2 className="text-base font-bold text-slate-900">
            Shipping Address
          </h2>
          <p className="font-semibold text-slate-800">
            {order.shippingAddress.fullName}
          </p>
          <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
          <p className="text-slate-600">
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </p>
          <p className="text-slate-600">Phone: {order.shippingAddress.phone}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Status Timeline
          </h2>
          <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx} className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900">
                  {ORDER_STATUS_LABELS[entry.status]} ({entry.role})
                </p>
                {entry.note && (
                  <p className="text-xs text-slate-600">Note: {entry.note}</p>
                )}
                <p className="text-[11px] text-slate-400">
                  {formatDateTime(entry.changedAt)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

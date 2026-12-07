import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { ClearCartOnMount } from "@/components/orders/ClearCartOnMount";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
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
    <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
      <ClearCartOnMount />

      <div className="text-center space-y-2">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="text-2xl font-extrabold text-slate-900">
          Order Placed Successfully!
        </h1>
        <p className="text-sm text-slate-600">
          Order Number:{" "}
          <span className="font-bold text-slate-900">{order.orderNumber}</span>{" "}
          &bull; Status:{" "}
          <span className="font-semibold text-amber-700">Pending</span>
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3 text-sm">
        <h2 className="font-bold text-slate-900">Order Summary</h2>
        <ul className="space-y-1.5">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex justify-between text-slate-700">
              <span>
                {item.name} ({item.variant}) &times; {item.quantity}
              </span>
              <span className="font-semibold">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
          <span>Total (Cash on Delivery)</span>
          <span>{formatCurrency(order.total)}</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 p-5 text-sm space-y-1">
        <h2 className="font-bold text-slate-900">Shipping Address</h2>
        <p className="text-slate-700">{order.shippingAddress.fullName}</p>
        <p className="text-slate-600">{order.shippingAddress.addressLine}</p>
        <p className="text-slate-600">
          {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
          {order.shippingAddress.pincode}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

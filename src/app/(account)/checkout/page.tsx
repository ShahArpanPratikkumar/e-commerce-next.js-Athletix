"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutSchema,
  type CheckoutInput,
} from "@/lib/validations/checkout.schema";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { useHydrated } from "@/hooks/use-store-hydration";
import { calculateShippingFee, formatCurrency } from "@/lib/utils";

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  if (!hydrated) {
    return <div className="h-72 animate-pulse rounded-xl bg-slate-200" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="text-sm text-slate-500">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="inline-block rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  async function onSubmit(values: CheckoutInput) {
    setServerError(null);
    const res = await placeOrderAction(values);
    if (res && !res.success) {
      setServerError(res.message);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Checkout</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-2 space-y-4 rounded-xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Shipping Address
          </h2>

          {serverError && (
            <p
              role="alert"
              className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {serverError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="co-name"
                className="block text-sm font-medium text-slate-700"
              >
                Full Name
              </label>
              <input
                id="co-name"
                type="text"
                {...register("fullName")}
                aria-describedby="co-name-error"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.fullName && (
                <p
                  id="co-name-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="co-phone"
                className="block text-sm font-medium text-slate-700"
              >
                Phone Number
              </label>
              <input
                id="co-phone"
                type="tel"
                {...register("phone")}
                aria-describedby="co-phone-error"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.phone && (
                <p
                  id="co-phone-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="co-address"
              className="block text-sm font-medium text-slate-700"
            >
              Address Line
            </label>
            <input
              id="co-address"
              type="text"
              {...register("addressLine")}
              aria-describedby="co-address-error"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
            {errors.addressLine && (
              <p
                id="co-address-error"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.addressLine.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="co-city"
                className="block text-sm font-medium text-slate-700"
              >
                City
              </label>
              <input
                id="co-city"
                type="text"
                {...register("city")}
                aria-describedby="co-city-error"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.city && (
                <p
                  id="co-city-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="co-state"
                className="block text-sm font-medium text-slate-700"
              >
                State
              </label>
              <input
                id="co-state"
                type="text"
                {...register("state")}
                aria-describedby="co-state-error"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.state && (
                <p
                  id="co-state-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {errors.state.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="co-pincode"
                className="block text-sm font-medium text-slate-700"
              >
                Pincode / ZIP
              </label>
              <input
                id="co-pincode"
                type="text"
                {...register("pincode")}
                aria-describedby="co-pincode-error"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {errors.pincode && (
                <p
                  id="co-pincode-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-600"
                >
                  {errors.pincode.message}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-bold text-slate-900">Payment Method</p>
            <p className="mt-1 text-xs text-slate-600">
              Cash on Delivery (COD) — Pay in cash when your order arrives.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {isSubmitting ? "Placing Order..." : "Place Order (Cash on Delivery)"}
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-6 h-fit space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.variant}`}
                className="flex justify-between py-2.5 gap-2"
              >
                <div>
                  <p className="font-medium text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.variant} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2 border-t border-slate-200 pt-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>
                {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedTransitions,
  type TransitionRule,
} from "@/lib/order-status";
import { updateOrderStatusAction } from "@/actions/order.actions";
import type { OrderStatus, UserRole } from "@/types";

export function OrderStatusActions({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string;
}) {
  const router = useRouter();
  const allowed = getAllowedTransitions(currentStatus, role, deliveredAt);

  const [pendingRule, setPendingRule] = useState<TransitionRule | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (allowed.length === 0) {
    return null;
  }

  async function executeTransition(rule: TransitionRule, reasonText?: string) {
    setLoading(true);
    setError(null);
    const res = await updateOrderStatusAction({
      orderId,
      nextStatus: rule.to,
      note: reasonText,
    });
    setLoading(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    setPendingRule(null);
    setNote("");
    router.refresh();
  }

  function handleClick(rule: TransitionRule) {
    setError(null);
    if (rule.requiresReason) {
      setPendingRule(rule);
    } else {
      void executeTransition(rule);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        {allowed.map((rule) => (
          <button
            key={rule.to}
            type="button"
            disabled={loading}
            onClick={() => handleClick(rule)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
              rule.variant === "danger"
                ? "bg-rose-600 text-white hover:bg-rose-700"
                : rule.variant === "secondary"
                ? "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            {rule.label}
          </button>
        ))}
      </div>

      {pendingRule && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <p className="text-sm font-semibold text-slate-900">
            Confirm: {pendingRule.label}
          </p>
          <div>
            <label
              htmlFor="status-reason"
              className="block text-xs font-medium text-slate-700"
            >
              Reason (required)
            </label>
            <textarea
              id="status-reason"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Enter reason..."
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading || !note.trim()}
              onClick={() => void executeTransition(pendingRule, note)}
              className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {loading ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setPendingRule(null);
                setNote("");
              }}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}

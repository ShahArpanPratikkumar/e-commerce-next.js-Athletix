"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  LogOut,
  Package,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { SessionUser } from "@/lib/auth-helpers";

export function UserMenu({ user }: { user: SessionUser | null }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const setItems = useCartStore((s) => s.setItems);
  const setAuthenticated = useCartStore((s) => s.setAuthenticated);

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
        >
          Register
        </Link>
      </div>
    );
  }

  async function handleLogout() {
    setOpen(false);
    setAuthenticated(false);
    setItems([]);
    await signOut({ redirect: false });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
      >
        <UserIcon className="h-4 w-4 text-slate-500" />
        <span className="max-w-[120px] truncate">
          {user.name || user.email}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg z-50"
          onMouseLeave={() => setOpen(false)}
        >
          <div className="border-b border-slate-100 px-3 py-2">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user.name}
            </p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>

          <Link
            href="/orders"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            <Package className="h-4 w-4" />
            My Orders
          </Link>

          <Link
            href="/wishlist"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            <Heart className="h-4 w-4" />
            Wishlist
          </Link>

          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

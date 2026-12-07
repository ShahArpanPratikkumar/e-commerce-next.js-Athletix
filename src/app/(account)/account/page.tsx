import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-900">Profile</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Name</p>
          <p className="mt-1 font-semibold text-slate-900">
            {user.name || "Customer"}
          </p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">
            Email
          </p>
          <p className="mt-1 font-semibold text-slate-900">{user.email}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Role</p>
          <p className="mt-1 font-semibold text-slate-900">{user.role}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/orders"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View My Orders
        </Link>
        <Link
          href="/wishlist"
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          View Wishlist
        </Link>
      </div>
    </div>
  );
}

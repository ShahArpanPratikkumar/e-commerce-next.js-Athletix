import Link from "next/link";
import {
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth-helpers";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      {/* Admin Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-indigo-950 text-indigo-100 md:flex">
        <div className="flex h-16 items-center border-b border-indigo-900 px-6">
          <Link href="/admin" className="text-lg font-black tracking-tight text-white">
            ATHLET<span className="text-emerald-400">IX</span> ADMIN
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4 text-sm font-medium">
          <Link
            href="/admin"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-indigo-900/70"
          >
            <LayoutDashboard className="h-4 w-4 text-indigo-300" />
            Dashboard
          </Link>
          <Link
            href="/admin/orders"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-indigo-900/70"
          >
            <ShoppingCart className="h-4 w-4 text-indigo-300" />
            Orders
          </Link>
          <Link
            href="/admin/products"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-indigo-900/70"
          >
            <Package className="h-4 w-4 text-indigo-300" />
            Products
          </Link>
          <Link
            href="/admin/users"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-indigo-900/70"
          >
            <Users className="h-4 w-4 text-indigo-300" />
            Users
          </Link>
          <Link
            href="/admin/reviews"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-indigo-900/70"
          >
            <MessageSquare className="h-4 w-4 text-indigo-300" />
            Reviews
          </Link>
        </nav>

        <div className="border-t border-indigo-900 p-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg bg-indigo-900/60 px-3 py-2 text-xs font-semibold text-indigo-100 hover:bg-indigo-900"
          >
            <Store className="h-4 w-4" />
            Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Admin Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-4">
            <span className="text-sm font-black text-indigo-950 md:hidden">
              ATHLETIX ADMIN
            </span>
            <nav className="flex items-center gap-3 text-xs font-semibold text-slate-600 md:hidden">
              <Link href="/admin">Dashboard</Link>
              <Link href="/admin/orders">Orders</Link>
              <Link href="/admin/products">Products</Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-indigo-100 px-2.5 py-1 font-semibold text-indigo-800">
              ADMIN
            </span>
            <span className="text-slate-600 font-medium">{admin.email}</span>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

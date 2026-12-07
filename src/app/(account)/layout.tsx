import Link from "next/link";
import { Heart, Package, User } from "lucide-react";
import { requireUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser("/orders");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <nav className="space-y-1 rounded-xl border border-slate-200 bg-white p-4">
              <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                My Account
              </p>
              <Link
                href="/orders"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Package className="h-4 w-4 text-slate-500" />
                My Orders
              </Link>
              <Link
                href="/wishlist"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Heart className="h-4 w-4 text-slate-500" />
                Wishlist
              </Link>
              <Link
                href="/account"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <User className="h-4 w-4 text-slate-500" />
                Profile
              </Link>
            </nav>
          </aside>
          <main className="lg:col-span-3">{children}</main>
        </div>
      </div>
      <Footer />
    </div>
  );
}

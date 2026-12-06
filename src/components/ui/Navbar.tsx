import Link from "next/link";
import Image from "next/image";
import { getCurrentUser } from "@/lib/auth-helpers";
import { NavLinks } from "@/components/ui/NavLinks";
import { CartBadge } from "@/components/ui/CartBadge";
import { UserMenu } from "@/components/ui/UserMenu";
import { MobileMenu } from "@/components/ui/MobileMenu";

export async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="bg-slate-950 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-slate-200">
        Free Express Shipping on orders over $100 &bull; Cash on Delivery
        Available &bull; 7-Day Easy Returns
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/logo.svg"
              alt="Athletix Store Logo"
              width={36}
              height={36}
              priority
            />
            <span className="text-xl font-black tracking-tight text-slate-950">
              ATHLET<span className="text-emerald-600">IX</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLinks />
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <CartBadge />
          <div className="hidden sm:block">
            <UserMenu user={user} />
          </div>
          <MobileMenu user={user} />
        </div>
      </div>
    </header>
  );
}

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h3 className="text-lg font-black tracking-tight text-white">
              ATHLET<span className="text-emerald-400">IX</span>
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Pro-grade sports equipment &amp; performance gear for Cricket,
              Football, Badminton, Tennis, Basketball, Fitness, Running, and
              Cycling.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Sports</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-white">
                  All Sports Gear
                </Link>
              </li>
              <li>
                <Link href="/categories/cricket" className="hover:text-white">
                  Cricket
                </Link>
              </li>
              <li>
                <Link href="/categories/football" className="hover:text-white">
                  Football
                </Link>
              </li>
              <li>
                <Link href="/categories/fitness" className="hover:text-white">
                  Gym &amp; Fitness
                </Link>
              </li>
              <li>
                <Link href="/categories/basketball" className="hover:text-white">
                  Basketball
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Account</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/orders" className="hover:text-white">
                  My Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white">
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Company</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white">
                  About Athletix
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">
                  Terms &amp; Policies
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Athletix Pro Sports Store. Built with
          Next.js App Router, MongoDB, Auth.js, and Zustand.
        </div>
      </div>
    </footer>
  );
}

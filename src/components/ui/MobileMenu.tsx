"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NavLinks } from "@/components/ui/NavLinks";
import { UserMenu } from "@/components/ui/UserMenu";
import type { SessionUser } from "@/lib/auth-helpers";

export function MobileMenu({ user }: { user: SessionUser | null }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle navigation menu"
        className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-16 border-b border-slate-200 bg-white px-4 py-4 shadow-md z-50">
          <nav className="flex flex-col gap-1">
            <NavLinks onNavigate={() => setOpen(false)} />
          </nav>
          <div className="mt-4 border-t border-slate-100 pt-4 sm:hidden">
            <UserMenu user={user} />
          </div>
        </div>
      )}
    </div>
  );
}

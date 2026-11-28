"use client";

import Link from "next/link";
import {
  BookUp,
  CircleDollarSign,
  FileCheck2,
  LayoutDashboard,
  LockKeyhole,
  ScrollText,
  Settings2,
} from "lucide-react";
import { ADMIN_PANELS, type AdminPanelId } from "@/lib/admin-panels";

const ICONS = {
  overview: LayoutDashboard,
  config: Settings2,
  price: CircleDollarSign,
  certificates: FileCheck2,
  book: BookUp,
  session: LockKeyhole,
} as const;

export function AdminSidebar({
  current,
  signedIn,
}: {
  current: AdminPanelId;
  signedIn: boolean;
}) {
  return (
    <aside className="border-b border-stone bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-72 lg:border-r lg:border-b-0">
      <div className="px-6 py-7">
        <p className="font-display text-xl font-semibold">Administration</p>
        <p className="mt-1 text-[12px] text-ink/55">Espace de pilotage 3W</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-1 lg:px-3 lg:pb-0">
        {ADMIN_PANELS.map(({ id, label }) => {
          const Icon = ICONS[id];
          const active = current === id || (!signedIn && id === "session");
          return (
            <Link
              key={id}
              href={`/admin?panel=${id}`}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-full px-4 py-3 text-[14px] transition lg:w-full ${
                active
                  ? "bg-sage text-ink"
                  : "text-ink/65 hover:bg-stone hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="hidden px-6 py-6 text-[12px] leading-relaxed text-ink/50 lg:block">
        <p className="flex items-center gap-2">
          <ScrollText className="h-3.5 w-3.5" />
          Accès par mot de passe serveur.
        </p>
        <p className="mt-2">Session valable 12 heures.</p>
      </div>
    </aside>
  );
}

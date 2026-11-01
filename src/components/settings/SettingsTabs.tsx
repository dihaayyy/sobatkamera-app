"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, UserRound } from "lucide-react";

const TABS = [
  { href: "/settings", label: "Profil", icon: UserRound },
  { href: "/settings/security", label: "Keamanan", icon: ShieldCheck },
];

export default function SettingsTabs() {
  const pathname = usePathname();

  return (
    <nav className="mb-6 inline-flex rounded-xl border border-gray-300 bg-white p-1">
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium ${
              active ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

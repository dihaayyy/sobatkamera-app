"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  Heart,
  LogOut,
  Receipt,
  Settings,
  Shield,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import NavDropdown from "./NavDropdown";
import type { User } from "@/services/auth.service";
import type { ApiStore } from "@/types/store";

type AccountLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  count?: number; // angka merah di samping label (0 = disembunyikan)
};

export function LinkCount({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="ml-auto rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

const storeLink = (store: ApiStore | null | undefined): AccountLink =>
  store === null
    ? { href: "/store/activate", label: "Buka Toko", icon: Store }
    : { href: "/store", label: "Dashboard Toko", icon: Store };

export const visibleAccountLinks = (
  user: User | null,
  store: ApiStore | null | undefined,
  activeOrders?: { rentals: number; sales: number; total: number },
): AccountLink[] =>
  [
    { href: "/settings/profile", label: "Profil Saya", icon: UserRound },
    {
      href: activeOrders && activeOrders.rentals === 0 && activeOrders.sales > 0
        ? "/orders?type=beli"
        : "/orders",
      label: "Pesanan Saya",
      icon: Receipt,
      count: activeOrders?.total,
    },
    storeLink(store),
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/settings", label: "Pengaturan", icon: Settings },
    { href: "/admin", label: "Admin Panel", icon: Shield, adminOnly: true },
  ].filter((link) => !link.adminOnly || user?.role === "ADMIN");

export function Avatar({
  user,
  size = 40,
}: {
  user: User | null;
  size?: number;
}) {
  const name = user?.name || "User";
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-black font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {user?.avatar ? (
        <Image
          src={user.avatar}
          alt={name}
          width={size}
          height={size}
          className="h-full w-full object-cover"
        />
      ) : (
        name.charAt(0).toUpperCase()
      )}
    </span>
  );
}

export default function AccountMenu({
  user,
  store,
  activeOrders,
  onLogout,
  compact = false,
}: {
  user: User | null;
  store: ApiStore | null | undefined;
  activeOrders?: { rentals: number; sales: number; total: number };
  onLogout: () => void;
  // true = tombol hanya avatar (navbar penjual)
  compact?: boolean;
}) {
  const name = user?.name || "User";
  const activeCount = activeOrders?.total ?? 0;

  return (
    <NavDropdown
      label={`Menu akun ${name}${activeCount ? `, ${activeCount} pesanan berjalan` : ""}`}
      badge={activeCount}
      badgeVariant="dot"
      triggerClassName={
        compact
          ? "relative flex rounded-full ring-offset-2 transition hover:ring-2 hover:ring-gray-300"
          : "relative flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-gray-900 transition-colors hover:bg-gray-100"
      }
      panelClassName="md:w-64"
      trigger={
        compact ? (
          <Avatar user={user} size={44} />
        ) : (
          <>
            <Avatar user={user} />
            <span className="max-w-[140px] truncate font-semibold">{name}</span>
            <ChevronDown className="h-4 w-4" />
          </>
        )
      }
    >
      <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3">
        <Avatar user={user} size={44} />
        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <span className="truncate font-semibold">{name}</span>
            {user?.role === "ADMIN" && (
              <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-800">
                Admin
              </span>
            )}
          </span>
          {user?.email && (
            <span className="block truncate text-xs text-gray-500">
              {user.email}
            </span>
          )}
        </span>
      </div>

      <nav className="py-1">
        {visibleAccountLinks(user, store, activeOrders).map(({ href, label, icon: Icon, count }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900"
          >
            <Icon className="h-4 w-4" />
            {label}
            <LinkCount count={count} />
          </Link>
        ))}
      </nav>

      <div className="border-t border-gray-200 py-1">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-600 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </NavDropdown>
  );
}

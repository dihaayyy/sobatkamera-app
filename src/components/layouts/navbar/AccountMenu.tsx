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
};

// Toko belum aktif → ajak membuka toko. Selama data toko belum dimuat (undefined),
// tetap "Toko Saya": halaman /store sendiri mengarahkan ke /store/activate bila perlu.
const storeLink = (store: ApiStore | null | undefined): AccountLink =>
  store === null
    ? { href: "/store/activate", label: "Buka Toko", icon: Store }
    : { href: "/store", label: "Toko Saya", icon: Store };

// Dipakai juga oleh menu mobile di Header
export const visibleAccountLinks = (
  user: User | null,
  store: ApiStore | null | undefined
): AccountLink[] =>
  [
    { href: "/settings/profile", label: "Profil Saya", icon: UserRound },
    { href: "/orders", label: "Pesanan Saya", icon: Receipt },
    storeLink(store),
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/settings", label: "Pengaturan", icon: Settings },
    { href: "/admin", label: "Admin Panel", icon: Shield, adminOnly: true },
  ].filter((link) => !link.adminOnly || user?.role === "ADMIN");

export function Avatar({ user, size = 40 }: { user: User | null; size?: number }) {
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
  onLogout,
  compact = false,
}: {
  user: User | null;
  store: ApiStore | null | undefined;
  onLogout: () => void;
  // true = tombol hanya avatar (navbar penjual)
  compact?: boolean;
}) {
  const name = user?.name || "User";

  return (
    <NavDropdown
      label={`Menu akun ${name}`}
      triggerClassName={
        compact
          ? "flex rounded-full ring-offset-2 transition hover:ring-2 hover:ring-gray-300"
          : "flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-gray-900 transition-colors hover:bg-gray-100"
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
            <span className="block truncate text-xs text-gray-500">{user.email}</span>
          )}
        </span>
      </div>

      <nav className="py-1">
        {visibleAccountLinks(user, store).map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-gray-200 py-1">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>
    </NavDropdown>
  );
}

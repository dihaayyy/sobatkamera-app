"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavbarData } from "@/lib/use-navbar-data";
import LogoMark from "@/components/layouts/LogoMark";
import AccountMenu from "@/components/layouts/navbar/AccountMenu";
import NotificationMenu from "@/components/layouts/navbar/NotificationMenu";

// Navbar khusus panel admin (/admin/*)
export default function AdminNav() {
  const router = useRouter();
  const { user, logout } = useAuth();
  // Mis. "Produk baru menunggu verifikasi" langsung terlihat dari panel admin
  const { notifications, unreadNotificationCount, markNotificationRead, markAllNotificationsRead } =
    useNavbarData();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="fixed top-0 z-50 w-full bg-white shadow-sm">
      <div className="container mx-auto flex items-center gap-3 px-4 py-3">
        <Link href="/admin" className="flex shrink-0 items-center gap-3">
          <LogoMark className="h-11 w-auto" />
          <span className="leading-none">
            <span className="block font-serif text-sm italic text-gray-600">Admin</span>
            <span className="block text-xl font-bold text-gray-900">SobatKamera</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <NotificationMenu
            notifications={notifications}
            unreadCount={unreadNotificationCount}
            onRead={markNotificationRead}
            onReadAll={markAllNotificationsRead}
          />
          <Link
            href="/"
            className="flex h-10 items-center gap-2 rounded-full border border-gray-300 px-3 text-sm font-medium text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900 sm:px-4"
          >
            <ExternalLink className="h-4 w-4" />
            <span className="hidden sm:inline">Lihat Situs</span>
          </Link>
          <AccountMenu user={user} store={undefined} onLogout={handleLogout} compact />
        </div>
      </div>
    </header>
  );
}

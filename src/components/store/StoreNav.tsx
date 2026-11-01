"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Camera,
  CircleAlert,
  CircleX,
  Clock,
  Info,
  MessageSquareText,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavbarData } from "@/lib/use-navbar-data";
import NavDropdown, { CountBadge, MenuEmpty, MenuHeader } from "@/components/layouts/navbar/NavDropdown";
import NotificationMenu from "@/components/layouts/navbar/NotificationMenu";
import AccountMenu from "@/components/layouts/navbar/AccountMenu";
import { hasCompleteLocation, type ApiStore } from "@/types/store";

type StoreNotice = {
  icon: LucideIcon;
  text: string;
  href: string;
  urgent?: boolean;
};

// isi dropdown ⓘ
function storeNotices(
  store: ApiStore,
  pendingCount: number,
  rejectedCount: number
): StoreNotice[] {
  const notices: StoreNotice[] = [];
  if (!store.is_active) {
    notices.push({
      icon: CircleAlert,
      text: "Tokomu dinonaktifkan admin. Kamu belum bisa menambah produk.",
      href: "/store/settings",
      urgent: true,
    });
  }
  if (rejectedCount > 0) {
    notices.push({
      icon: CircleX,
      text: `${rejectedCount} produk ditolak admin. Lihat alasannya dan perbaiki supaya bisa tayang.`,
      href: "/store/products?status=rejected",
      urgent: true,
    });
  }
  if (pendingCount > 0) {
    notices.push({
      icon: Clock,
      text: `${pendingCount} produk menunggu verifikasi admin.`,
      href: "/store/products?status=pending_verification",
    });
  }
  if (!hasCompleteLocation(store)) {
    notices.push({
      icon: Info,
      text: "Lokasi toko belum lengkap. Tandai di peta supaya pembeli di sekitarmu bisa menyewa.",
      href: "/store/settings",
    });
  }
  if (!store.no_whatsapp) {
    notices.push({
      icon: Info,
      text: "Tambahkan nomor WhatsApp supaya pembeli mudah menghubungimu.",
      href: "/store/settings",
    });
  }
  if (!store.alamat) {
    notices.push({
      icon: Info,
      text: "Tambahkan alamat pengambilan barang untuk penyewa yang datang langsung.",
      href: "/store/settings",
    });
  }
  return notices;
}

// Navbar khusus dashboard penjual (/store/*)
export default function StoreNav({
  store,
  pendingCount,
  rejectedCount,
}: {
  store: ApiStore;
  pendingCount: number;
  rejectedCount: number;
}) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const {
    notifications,
    unreadNotificationCount,
    chats,
    activeOrders,
    markNotificationRead,
    markAllNotificationsRead,
  } = useNavbarData();

  // Hanya chat di mana user ini penjualnya (bukan chat saat ia sendiri belanja)
  const buyerMessages = chats
    .filter((chat) => chat.sellerId === user?.user_id)
    .reduce((sum, chat) => sum + chat.unread, 0);
  const notices = storeNotices(store, pendingCount, rejectedCount);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="fixed top-0 z-50 w-full bg-white shadow-sm">
      <div className="container mx-auto flex items-center gap-3 px-4 py-3">
        <Link href="/store" className="flex shrink-0 items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-black text-white">
            <Camera className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-serif text-sm italic text-gray-600">Mitra</span>
            <span className="block text-xl font-bold text-gray-900">SobatKamera</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <NotificationMenu
            notifications={notifications}
            unreadCount={unreadNotificationCount}
            onRead={markNotificationRead}
            onReadAll={markAllNotificationsRead}
            badgeVariant="dot"
          />

          <Link
            href="/chat"
            aria-label={`Pesan dari pembeli${buyerMessages ? `, ${buyerMessages} belum dibaca` : ""}`}
            className="relative mx-1 flex h-10 items-center gap-2 rounded-full bg-black px-3 text-sm font-semibold text-white transition-colors hover:bg-gray-800 sm:px-4"
          >
            <MessageSquareText className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">Pesan dari Pembeli</span>
            <CountBadge count={buyerMessages} />
          </Link>

          <NavDropdown
            label={`Info toko${notices.length ? `, ${notices.length} hal perlu diperhatikan` : ""}`}
            trigger={<Info className="h-6 w-6" />}
            badge={notices.length}
            badgeVariant="dot"
            panelClassName="md:w-80"
          >
            <MenuHeader title="Info Toko" />
            {notices.length === 0 ? (
              <MenuEmpty>Semua beres! Tidak ada yang perlu diperhatikan.</MenuEmpty>
            ) : (
              <ul className="divide-y divide-gray-100">
                {notices.map(({ icon: Icon, text, href, urgent }) => (
                  <li key={text}>
                    <Link href={href} className="flex gap-3 px-4 py-3 text-sm hover:bg-gray-50">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          urgent ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="pt-1.5 text-gray-700">{text}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </NavDropdown>

          <div className="ml-1">
            <AccountMenu
              user={user}
              store={store}
              activeOrders={activeOrders}
              onLogout={handleLogout}
              compact
            />
          </div>
        </div>
      </div>
    </header>
  );
}

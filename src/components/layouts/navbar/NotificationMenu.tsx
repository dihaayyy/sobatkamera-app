"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BadgeCheck,
  Bell,
  CalendarClock,
  CircleCheckBig,
  CircleX,
  ClipboardCheck,
  MessageSquareWarning,
  Package,
  ShoppingBag,
  Star,
  Store,
  Truck,
  Wallet,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import NavDropdown, { MenuEmpty, MenuHeader, MenuTabs } from "./NavDropdown";
import {
  formatDateTime,
  formatDeadline,
  formatRelativeTime,
  formatRupiah,
} from "@/lib/format";
import type { NotificationItem, OrderStatus } from "@/lib/navbar-data";
import { SHIPPING_STATUS_LABEL } from "@/services/transaction.service";

const ORDER_STATUS: Record<
  OrderStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  diproses: { label: "Sedang diproses", icon: Package, className: "bg-amber-100 text-amber-700" },
  siap_diambil: { label: "Siap diambil di toko", icon: Store, className: "bg-blue-100 text-blue-700" },
  diantar: { label: "Sedang diantar", icon: Truck, className: "bg-indigo-100 text-indigo-700" },
  sampai: { label: "Sudah sampai", icon: CircleCheckBig, className: "bg-green-100 text-green-700" },
};

type Filter = "semua" | "transaksi" | "tenggat";

// Sama dengan pembagian kategori di backend (GET /notifications?category=...)
const isDeadline = (item: NotificationItem) =>
  item.type === "rental_deadline" || item.type === "payment_deadline";

export function describeNotification(item: NotificationItem) {
  const kind = item.transaction === "sewa" ? "Sewa" : "Pembelian";

  if (item.type === "payment_expired") {
    return {
      icon: XCircle,
      iconClass: "bg-red-100 text-red-700",
      title: `${kind} dibatalkan: pembayaran melewati tenggat`,
      detail: null,
    };
  }

  if (item.type === "review_received") {
    const low = (item.rating ?? 5) <= 2;
    return {
      icon: Star,
      iconClass: low ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700",
      title: `Ulasan baru${item.rating ? ` ★${item.rating}` : ""}${item.note ? `: "${item.note}"` : ""}`,
      detail: null,
    };
  }

  if (item.type === "complaint_received") {
    return {
      icon: MessageSquareWarning,
      iconClass: "bg-red-100 text-red-700",
      title: `Komplain baru${item.note ? `: ${item.note}` : ""}`,
      detail: null,
    };
  }

  if (item.type === "product_published") {
    return {
      icon: BadgeCheck,
      iconClass: "bg-green-100 text-green-700",
      title: "Produk lolos verifikasi dan sudah tayang",
      detail: null,
    };
  }

  if (item.type === "product_rejected") {
    return {
      icon: CircleX,
      iconClass: "bg-red-100 text-red-700",
      title: `Produk ditolak${item.note ? `: ${item.note}` : ""}`,
      detail: null,
    };
  }

  if (item.type === "product_pending_review") {
    return {
      icon: ClipboardCheck,
      iconClass: "bg-amber-100 text-amber-700",
      title: item.note
        ? "Produk diajukan ulang, menunggu verifikasi"
        : "Produk baru menunggu verifikasi",
      detail: null,
    };
  }

  if (item.type === "new_order") {
    return {
      icon: ShoppingBag,
      iconClass: "bg-blue-100 text-blue-700",
      title: `Pesanan ${kind.toLowerCase()} baru${item.amount ? ` · ${formatRupiah(item.amount)}` : ""}${
        item.deadline ? " (menunggu pembayaran online)" : ""
      }`,
      detail: null,
    };
  }

  if (item.type === "shipping_update") {
    const failed = item.shippingStatus === "returned" || item.shippingStatus === "cancelled";
    return {
      icon: failed ? XCircle : item.shippingStatus === "delivered" ? CircleCheckBig : Truck,
      iconClass: failed
        ? "bg-red-100 text-red-700"
        : item.shippingStatus === "delivered"
          ? "bg-green-100 text-green-700"
          : "bg-indigo-100 text-indigo-700",
      title: `Paket: ${item.shippingStatus ? SHIPPING_STATUS_LABEL[item.shippingStatus] : "status diperbarui"}${
        item.note ? ` · resi ${item.note}` : ""
      }`,
      detail: null,
    };
  }

  if (item.type === "deposit_refunded") {
    return {
      icon: Wallet,
      iconClass: "bg-green-100 text-green-700",
      title: `Deposit ${item.amount ? formatRupiah(item.amount) + " " : ""}sudah dikembalikan`,
      detail: null,
    };
  }

  if (item.type === "order" && item.status) {
    const status = ORDER_STATUS[item.status];
    return {
      icon: status.icon,
      iconClass: status.className,
      title: `${kind}: ${status.label}`,
      detail: null,
    };
  }

  const deadline = item.deadline ? formatDeadline(item.deadline) : null;
  const isPayment = item.type === "payment_deadline";
  return {
    icon: isPayment ? Wallet : CalendarClock,
    iconClass: deadline?.urgent ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700",
    title: isPayment
      ? `Bayar ${item.amount ? formatRupiah(item.amount) : "pesanan"} sebelum tenggat`
      : "Batas pengembalian barang sewaan",
    detail: deadline && item.deadline
      ? {
          label: deadline.label,
          urgent: deadline.urgent,
          date: formatDateTime(item.deadline),
        }
      : null,
  };
}

export default function NotificationMenu({
  notifications,
  unreadCount,
  onRead,
  onReadAll,
  badgeVariant = "count",
}: {
  notifications: NotificationItem[];
  // Total dari backend; daftar notifikasi hanya berisi 10 terbaru
  unreadCount: number;
  onRead: (id: string) => void;
  onReadAll: () => void;
  badgeVariant?: "count" | "dot";
}) {
  const [filter, setFilter] = useState<Filter>("semua");
  const unread = unreadCount;
  const deadlineCount = notifications.filter(
    (item) => isDeadline(item) && !item.read
  ).length;

  const visible = notifications.filter((item) =>
    filter === "semua" ? true : filter === "tenggat" ? isDeadline(item) : !isDeadline(item)
  );

  return (
    <NavDropdown
      label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`}
      trigger={<Bell className="h-6 w-6" />}
      badge={unread}
      badgeVariant={badgeVariant}
    >
      <MenuHeader title="Notifikasi" href="/notifications" />
      {unread > 0 && (
        <div className="flex justify-end border-b border-gray-200 px-4 py-2">
          <button
            type="button"
            onClick={onReadAll}
            className="text-xs font-medium text-gray-600 hover:text-gray-900"
          >
            Tandai semua dibaca
          </button>
        </div>
      )}
      <MenuTabs
        active={filter}
        onChange={setFilter}
        tabs={[
          { value: "semua", label: "Semua" },
          { value: "transaksi", label: "Transaksi" },
          { value: "tenggat", label: "Tenggat", count: deadlineCount },
        ]}
      />

      {visible.length === 0 ? (
        <MenuEmpty>Belum ada notifikasi.</MenuEmpty>
      ) : (
        <ul className="max-h-[60vh] divide-y divide-gray-100 overflow-y-auto md:max-h-96">
          {visible.map((item) => {
            const { icon: Icon, iconClass, title, detail } = describeNotification(item);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => onRead(item.id)}
                  className={`flex gap-3 px-4 py-3 transition-colors hover:bg-gray-50 ${
                    item.read ? "" : "bg-gray-50/70"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${iconClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium leading-snug">{title}</span>
                      {!item.read && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" aria-label="Belum dibaca" />
                      )}
                    </span>
                    <span className="block truncate text-sm text-gray-600">
                      {item.productName}
                    </span>
                    {detail && (
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 text-xs">
                        <span
                          className={`rounded px-1.5 py-0.5 font-semibold ${
                            detail.urgent ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {detail.label}
                        </span>
                        <span className="text-gray-500">{detail.date}</span>
                      </span>
                    )}
                    <span className="mt-1 block text-xs text-gray-400">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </NavDropdown>
  );
}

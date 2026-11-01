"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCheck, LoaderCircle, Trash2 } from "lucide-react";
import { describeNotification } from "@/components/layouts/navbar/NotificationMenu";
import { useNavbarData } from "@/contexts/NavbarDataContext";
import { ApiError } from "@/lib/api";
import { formatRelativeTime } from "@/lib/format";
import type { NotificationItem } from "@/lib/navbar-data";
import { navbarService } from "@/services/navbar.service";

export default function NotificationList({
  items,
  unreadCount,
}: {
  items: NotificationItem[];
  unreadCount: number;
}) {
  const router = useRouter();
  const { refresh: refreshNavbar, markAllNotificationsRead } = useNavbarData();
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const visible = items.filter((item) => !removedIds.has(item.id));
  const isRead = (item: NotificationItem) => item.read || readIds.has(item.id);

  const markRead = (item: NotificationItem) => {
    if (isRead(item)) return;
    setReadIds((previous) => new Set(previous).add(item.id));
    void navbarService
      .markNotificationRead(item.id)
      .catch(() => undefined)
      .finally(() => void refreshNavbar());
  };

  const handleMarkAll = async () => {
    setIsMarkingAll(true);
    setError("");
    try {
      await markAllNotificationsRead();
      setReadIds(new Set(items.map((item) => item.id)));
      router.refresh();
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleDelete = async (item: NotificationItem) => {
    setBusyId(item.id);
    setError("");
    try {
      await navbarService.deleteNotification(item.id);
      setRemovedIds((previous) => new Set(previous).add(item.id));
      router.refresh();
      void refreshNavbar();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menghapus notifikasi.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm text-gray-600">
          {unreadCount > 0 ? `${unreadCount} belum dibaca` : "Semua sudah dibaca"}
        </p>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAll}
            disabled={isMarkingAll}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 disabled:opacity-60"
          >
            {isMarkingAll ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCheck className="h-4 w-4" />
            )}
            Tandai semua dibaca
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {visible.map((item) => {
          const { icon: Icon, iconClass, title, detail } = describeNotification(item);
          const read = isRead(item);
          return (
            <li key={item.id} className={`flex items-start gap-2 pr-3 ${read ? "" : "bg-gray-50"}`}>
              <Link
                href={item.href}
                onClick={() => markRead(item)}
                className="flex min-w-0 flex-1 gap-3 px-4 py-4 hover:bg-gray-50"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconClass}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start gap-2">
                    <span className="text-sm font-medium leading-snug text-gray-900">{title}</span>
                    {!read && (
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600"
                        aria-label="Belum dibaca"
                      />
                    )}
                  </span>
                  <span className="block truncate text-sm text-gray-600">{item.productName}</span>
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
              <button
                type="button"
                onClick={() => handleDelete(item)}
                disabled={busyId === item.id}
                aria-label="Hapus notifikasi"
                title="Hapus notifikasi"
                className="mt-4 shrink-0 rounded p-1.5 text-gray-400 transition-colors hover:text-red-600 disabled:opacity-60"
              >
                {busyId === item.id ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

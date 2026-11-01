"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import type { ChatThread } from "@/lib/navbar-data";

type Filter = "semua" | "penjual" | "pembeli";

export function ContactAvatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-black font-semibold text-white ${
        size === "lg" ? "h-11 w-11" : "h-10 w-10 text-sm"
      }`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function ConversationList({
  chats,
  activeId,
  isLoading,
  error,
}: {
  chats: ChatThread[];
  activeId?: string;
  isLoading: boolean;
  error: string | null;
}) {
  const [filter, setFilter] = useState<Filter>("semua");

  // Filter hanya muncul kalau user punya chat sebagai pembeli dan sebagai penjual sekaligus
  const hasBothRoles =
    chats.some((chat) => chat.contactRole === "penjual") &&
    chats.some((chat) => chat.contactRole === "pembeli");
  const visible =
    filter === "semua" || !hasBothRoles
      ? chats
      : chats.filter((chat) => chat.contactRole === filter);

  const filters: { value: Filter; label: string }[] = [
    { value: "semua", label: "Semua" },
    { value: "penjual", label: "Dengan Toko" },
    { value: "pembeli", label: "Dari Pembeli" },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 px-4 py-3">
        <h1 className="text-lg font-bold text-gray-900">Chat</h1>
        {hasBothRoles && (
          <div className="mt-2 flex gap-1.5">
            {filters.map((option) => {
              const unread = chats
                .filter((chat) => option.value === "semua" || chat.contactRole === option.value)
                .reduce((sum, chat) => sum + chat.unread, 0);
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={filter === option.value}
                  onClick={() => setFilter(option.value)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    filter === option.value
                      ? "border-black bg-black text-white"
                      : "border-gray-300 text-gray-700 hover:border-gray-900"
                  }`}
                >
                  {option.label}
                  {unread > 0 && <span className="ml-1 text-red-500">{unread}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <ul className="divide-y divide-gray-100">
            {Array.from({ length: 5 }).map((_, index) => (
              <li key={index} className="flex gap-3 px-4 py-3">
                <span className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-gray-200" />
                <span className="flex-1 space-y-2 py-1">
                  <span className="block h-3 w-1/2 animate-pulse rounded bg-gray-200" />
                  <span className="block h-3 w-3/4 animate-pulse rounded bg-gray-200" />
                </span>
              </li>
            ))}
          </ul>
        ) : error && chats.length === 0 ? (
          <p className="px-4 py-6 text-sm text-red-700">{error}</p>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <MessageSquareText className="h-10 w-10 text-gray-300" />
            <p className="mt-3 text-sm font-semibold text-gray-900">Belum ada percakapan</p>
            <p className="mt-1 text-sm text-gray-500">
              Tanyakan ketersediaan atau kondisi barang lewat tombol &quot;Chat Penjual&quot; di
              halaman produk.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {visible.map((chat) => {
              const active = chat.id === activeId;
              return (
                <li key={chat.id}>
                  <Link
                    href={chat.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex gap-3 px-4 py-3 transition-colors ${
                      active ? "bg-gray-100" : "hover:bg-gray-50"
                    }`}
                  >
                    <ContactAvatar name={chat.contactName} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-gray-900">
                          {chat.contactName}
                        </span>
                        <span className="shrink-0 text-xs text-gray-400">
                          {formatRelativeTime(chat.updatedAt)}
                        </span>
                      </span>
                      <span className="block truncate text-xs text-gray-500">
                        {chat.contactRole === "pembeli" ? "Pembeli" : "Toko"}
                        {chat.product && ` · ${chat.product.name}`}
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-sm ${
                            chat.unread ? "font-medium text-gray-900" : "text-gray-600"
                          }`}
                        >
                          {chat.lastMessageMine && "Kamu: "}
                          {chat.lastMessage}
                        </span>
                        {chat.unread > 0 && (
                          <span className="shrink-0 rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
                            {chat.unread}
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

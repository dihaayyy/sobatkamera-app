"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquareText, Star } from "lucide-react";
import NavDropdown, { MenuEmpty, MenuHeader, MenuTabs } from "./NavDropdown";
import { formatRelativeTime } from "@/lib/format";
import type {
  ChatThread,
  Complaint,
  ComplaintStatus,
  PendingReview,
} from "@/lib/navbar-data";

type Tab = "chat" | "komplain" | "ulasan";

const COMPLAINT_STATUS: Record<ComplaintStatus, { label: string; className: string }> = {
  menunggu: { label: "Menunggu respon", className: "bg-amber-100 text-amber-700" },
  diproses: { label: "Diproses", className: "bg-blue-100 text-blue-700" },
  selesai: { label: "Selesai", className: "bg-green-100 text-green-700" },
};

const TAB_LINKS: Record<Tab, { title: string; href: string }> = {
  chat: { title: "Chat", href: "/chat" },
  komplain: { title: "Komplain Pesanan", href: "/complaints" },
  ulasan: { title: "Ulasan", href: "/reviews" },
};

function Initial({ name }: { name: string }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export default function MessageMenu({
  chats,
  complaints,
  pendingReviews,
}: {
  chats: ChatThread[];
  complaints: Complaint[];
  pendingReviews: PendingReview[];
}) {
  const [tab, setTab] = useState<Tab>("chat");

  const unreadChats = chats.reduce((sum, chat) => sum + chat.unread, 0);
  const unreadComplaints = complaints.filter((item) => item.unread).length;
  const total = unreadChats + unreadComplaints;

  return (
    <NavDropdown
      label={`Pesan${total ? `, ${total} baru` : ""}`}
      trigger={<MessageSquareText className="h-6 w-6" />}
      badge={total}
    >
      <MenuHeader title={TAB_LINKS[tab].title} href={TAB_LINKS[tab].href} />
      <MenuTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: "chat", label: "Chat", count: unreadChats },
          { value: "komplain", label: "Komplain", count: unreadComplaints },
          { value: "ulasan", label: "Ulasan", count: pendingReviews.length, countTone: "gray" },
        ]}
      />

      <div className="max-h-[60vh] overflow-y-auto md:max-h-96">
        {tab === "chat" &&
          (chats.length === 0 ? (
            <MenuEmpty>Belum ada percakapan.</MenuEmpty>
          ) : (
            <ul className="divide-y divide-gray-100">
              {chats.map((chat) => (
                <li key={chat.id}>
                  <Link href={chat.href} className="flex gap-3 px-4 py-3 hover:bg-gray-50">
                    <Initial name={chat.contactName} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{chat.contactName}</span>
                        <span className="shrink-0 text-xs text-gray-400">
                          {formatRelativeTime(chat.updatedAt)}
                        </span>
                      </span>
                      {chat.product && (
                        <span className="block truncate text-xs text-gray-500">
                          {chat.product.name}
                        </span>
                      )}
                      <span className="flex items-center justify-between gap-2">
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
              ))}
            </ul>
          ))}

        {tab === "komplain" &&
          (complaints.length === 0 ? (
            <MenuEmpty>Tidak ada komplain pesanan.</MenuEmpty>
          ) : (
            <ul className="divide-y divide-gray-100">
              {complaints.map((item) => {
                const status = COMPLAINT_STATUS[item.status];
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className={`block px-4 py-3 hover:bg-gray-50 ${item.unread ? "bg-gray-50/70" : ""}`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500">
                          Pesanan {item.orderCode}
                        </span>
                        <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${status.className}`}>
                          {status.label}
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-sm font-semibold">
                        {item.productName}
                      </span>
                      <span className="block truncate text-sm text-gray-600">{item.issue}</span>
                      <span className="mt-1 block text-xs text-gray-400">
                        Diperbarui {formatRelativeTime(item.updatedAt)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ))}

        {tab === "ulasan" &&
          (pendingReviews.length === 0 ? (
            <MenuEmpty>Semua pesanan sudah kamu ulas. Terima kasih!</MenuEmpty>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pendingReviews.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-yellow-600">
                    <Star className="h-4 w-4 fill-current" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.productName}</span>
                    <span className="block truncate text-xs text-gray-500">
                      {item.storeName} · selesai {formatRelativeTime(item.completedAt)}
                    </span>
                  </span>
                  <Link
                    href={item.href}
                    className="shrink-0 rounded-lg bg-black px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-800"
                  >
                    Tulis Ulasan
                  </Link>
                </li>
              ))}
            </ul>
          ))}
      </div>
    </NavDropdown>
  );
}

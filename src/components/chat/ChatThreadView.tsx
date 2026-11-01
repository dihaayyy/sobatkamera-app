"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowLeft, Camera, Check, CheckCheck, Clock, LoaderCircle, RotateCw, SendHorizontal } from "lucide-react";
import { ContactAvatar } from "@/components/chat/ConversationList";
import { ApiError } from "@/lib/api";
import { formatDayLabel, formatTime } from "@/lib/format";
import type { ChatThread } from "@/lib/navbar-data";
import { useMessages, useSendMessage } from "@/lib/use-chat";

const MAX_LENGTH = 2000;
const STICK_THRESHOLD = 120;

type OutboxItem = {
  tempId: string;
  content: string;
  createdAt: string;
  status: "sending" | "failed";
  error?: string;
};

type Bubble = {
  key: string;
  content: string;
  createdAt: string;
  mine: boolean;
  isRead?: boolean;
  outbox?: OutboxItem;
};

export default function ChatThreadView({
  conversationId,
  chat,
  currentUserId,
}: {
  conversationId: string;
  chat?: ChatThread;
  currentUserId: string;
}) {
  const messagesQuery = useMessages(conversationId);
  const sendMutation = useSendMessage(conversationId);
  const [draft, setDraft] = useState("");
  const [outbox, setOutbox] = useState<OutboxItem[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const restoreScroll = useRef<{ height: number; top: number } | null>(null);

  const messages = messagesQuery.data ?? [];
  const bubbles: Bubble[] = [
    ...messages.map((message) => ({
      key: message.message_id,
      content: message.content,
      createdAt: message.created_at,
      mine: message.sender_id === currentUserId,
      isRead: message.is_read,
    })),
    ...outbox.map((item) => ({
      key: item.tempId,
      content: item.content,
      createdAt: item.createdAt,
      mine: true,
      outbox: item,
    })),
  ];

  const firstKey = bubbles[0]?.key;
  const lastKey = bubbles.at(-1)?.key;

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || !restoreScroll.current) return;
    el.scrollTop = el.scrollHeight - restoreScroll.current.height + restoreScroll.current.top;
    restoreScroll.current = null;
  }, [firstKey]);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [lastKey]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD;
  };

  const loadOlder = () => {
    const el = scrollRef.current;
    if (el) restoreScroll.current = { height: el.scrollHeight, top: el.scrollTop };
    void messagesQuery.fetchNextPage();
  };

  const deliver = async (item: OutboxItem) => {
    try {
      await sendMutation.mutateAsync(item.content);
      setOutbox((items) => items.filter((entry) => entry.tempId !== item.tempId));
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Pesan gagal terkirim.";
      setOutbox((items) =>
        items.map((entry) =>
          entry.tempId === item.tempId ? { ...entry, status: "failed", error: message } : entry
        )
      );
    }
  };

  const send = () => {
    const content = draft.trim();
    if (!content) return;
    const item: OutboxItem = {
      tempId: `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      content,
      createdAt: new Date().toISOString(),
      status: "sending",
    };
    stickToBottom.current = true;
    setOutbox((items) => [...items, item]);
    setDraft("");
    void deliver(item);
  };

  const retry = (item: OutboxItem) => {
    const retrying = { ...item, status: "sending" as const, error: undefined };
    setOutbox((items) => items.map((entry) => (entry.tempId === item.tempId ? retrying : entry)));
    void deliver(retrying);
  };

  const discard = (item: OutboxItem) =>
    setOutbox((items) => items.filter((entry) => entry.tempId !== item.tempId));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    send();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  const loadError =
    messagesQuery.error instanceof ApiError
      ? messagesQuery.error.message
      : messagesQuery.error
        ? "Pesan tidak bisa dimuat."
        : null;

  return (
    <div className="flex h-full flex-col">
      {/* Kepala percakapan */}
      <div className="flex items-center gap-3 border-b border-gray-200 px-3 py-2.5 md:px-4">
        <Link
          href="/chat"
          aria-label="Kembali ke daftar chat"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 md:hidden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        {chat ? (
          <>
            <ContactAvatar name={chat.contactName} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{chat.contactName}</p>
              <p className="text-xs text-gray-500">
                {chat.contactRole === "pembeli" ? "Pembeli" : "Penjual"}
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 space-y-1.5">
            <span className="block h-3.5 w-32 animate-pulse rounded bg-gray-200" />
            <span className="block h-3 w-16 animate-pulse rounded bg-gray-200" />
          </div>
        )}
      </div>

      {/* Produk yang sedang dibicarakan */}
      {chat?.product && (
        <Link
          href={`/product/${chat.product.id}`}
          className="flex items-center gap-3 border-b border-gray-200 bg-gray-50 px-4 py-2 hover:bg-gray-100"
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-white text-gray-300">
            {chat.product.image ? (
              <Image src={chat.product.image} alt="" fill sizes="40px" className="object-cover" />
            ) : (
              <Camera className="h-5 w-5" />
            )}
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-gray-500">Membahas produk</span>
            <span className="block truncate text-sm font-medium text-gray-900">
              {chat.product.name}
            </span>
          </span>
        </Link>
      )}

      {/* Daftar pesan */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto bg-gray-50/60 px-3 py-4 md:px-6"
        role="log"
        aria-live="polite"
      >
        {messagesQuery.isPending ? (
          <div className="flex h-full items-center justify-center text-gray-400">
            <LoaderCircle className="h-6 w-6 animate-spin" />
          </div>
        ) : loadError && messages.length === 0 ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{loadError}</p>
        ) : (
          <>
            {messagesQuery.hasNextPage && (
              <div className="mb-4 flex justify-center">
                <button
                  type="button"
                  onClick={loadOlder}
                  disabled={messagesQuery.isFetchingNextPage}
                  className="flex items-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-1.5 text-xs font-medium text-gray-700 hover:border-gray-900 disabled:opacity-60"
                >
                  {messagesQuery.isFetchingNextPage && (
                    <LoaderCircle className="h-3 w-3 animate-spin" />
                  )}
                  Muat pesan sebelumnya
                </button>
              </div>
            )}

            {bubbles.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">
                Belum ada pesan. Mulai dengan menyapa
                {chat?.contactRole === "penjual" ? " penjual" : ""} dan tanyakan apa yang ingin
                kamu ketahui.
              </p>
            )}

            <ul className="space-y-1.5">
              {bubbles.map((bubble, index) => {
                const day = formatDayLabel(bubble.createdAt);
                const showDay =
                  index === 0 || formatDayLabel(bubbles[index - 1].createdAt) !== day;
                return (
                  <Fragment key={bubble.key}>
                    {showDay && (
                      <li className="flex justify-center py-2">
                        <span className="rounded-full bg-white px-3 py-0.5 text-xs text-gray-500 shadow-sm">
                          {day}
                        </span>
                      </li>
                    )}
                    <MessageBubble bubble={bubble} onRetry={retry} onDiscard={discard} />
                  </Fragment>
                );
              })}
            </ul>
          </>
        )}
      </div>

      {/* Kolom tulis pesan */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-gray-200 p-3">
        <label className="sr-only" htmlFor="chat-input">
          Tulis pesan
        </label>
        <textarea
          id="chat-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={MAX_LENGTH}
          rows={Math.min(5, Math.max(1, draft.split("\n").length))}
          placeholder="Tulis pesan..."
          className="max-h-32 flex-1 resize-none rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Kirim pesan"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-white transition-colors hover:bg-gray-800 disabled:opacity-40"
        >
          <SendHorizontal className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

function MessageBubble({
  bubble,
  onRetry,
  onDiscard,
}: {
  bubble: Bubble;
  onRetry: (item: OutboxItem) => void;
  onDiscard: (item: OutboxItem) => void;
}) {
  const failed = bubble.outbox?.status === "failed";

  return (
    <li className={`flex flex-col ${bubble.mine ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm md:max-w-[65%] ${
          bubble.mine
            ? `rounded-br-md bg-black text-white ${failed ? "opacity-60" : ""}`
            : "rounded-bl-md border border-gray-200 bg-white text-gray-900"
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{bubble.content}</p>
        <span
          className={`mt-0.5 flex items-center justify-end gap-1 text-[10px] ${
            bubble.mine ? "text-gray-300" : "text-gray-400"
          }`}
        >
          {formatTime(bubble.createdAt)}
          {bubble.mine &&
            (bubble.outbox ? (
              bubble.outbox.status === "sending" && <Clock className="h-3 w-3" aria-label="Mengirim" />
            ) : bubble.isRead ? (
              <CheckCheck className="h-3.5 w-3.5 text-sky-300" aria-label="Dibaca" />
            ) : (
              <Check className="h-3.5 w-3.5" aria-label="Terkirim" />
            ))}
        </span>
      </div>
      {failed && bubble.outbox && (
        <p className="mt-1 flex items-center gap-2 text-xs text-red-600">
          {bubble.outbox.error}
          <button
            type="button"
            onClick={() => onRetry(bubble.outbox!)}
            className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
          >
            <RotateCw className="h-3 w-3" />
            Coba lagi
          </button>
          <button
            type="button"
            onClick={() => onDiscard(bubble.outbox!)}
            className="font-medium text-gray-500 underline underline-offset-2"
          >
            Hapus
          </button>
        </p>
      )}
    </li>
  );
}

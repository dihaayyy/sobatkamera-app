"use client";

import { MessageSquareText } from "lucide-react";
import ChatThreadView from "@/components/chat/ChatThreadView";
import ConversationList from "@/components/chat/ConversationList";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api";
import { useConversations } from "@/lib/use-chat";

export default function ChatApp({ activeId }: { activeId?: string }) {
  const { user } = useAuth();
  const conversations = useConversations();
  const chats = conversations.data ?? [];
  const activeChat = chats.find((chat) => chat.id === activeId);

  const listError =
    conversations.error instanceof ApiError
      ? conversations.error.message
      : conversations.error
        ? "Daftar chat tidak bisa dimuat."
        : null;

  return (
    <div className="flex h-full overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <aside
        className={`w-full border-gray-200 md:block md:w-80 md:shrink-0 md:border-r lg:w-96 ${
          activeId ? "hidden" : "block"
        }`}
      >
        <ConversationList
          chats={chats}
          activeId={activeId}
          isLoading={conversations.isPending}
          error={listError}
        />
      </aside>

      <section className={`min-w-0 flex-1 ${activeId ? "block" : "hidden md:block"}`}>
        {activeId && user ? (
          conversations.isSuccess && !activeChat ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="font-semibold text-gray-900">Percakapan tidak ditemukan</p>
              <p className="mt-1 text-sm text-gray-500">
                Mungkin tautannya salah atau kamu bukan peserta percakapan ini.
              </p>
            </div>
          ) : (
            <ChatThreadView
              key={activeId}
              conversationId={activeId}
              chat={activeChat}
              currentUserId={user.user_id}
            />
          )
        ) : (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-gray-500">
            <MessageSquareText className="h-12 w-12 text-gray-300" />
            <p className="mt-3 text-sm">Pilih percakapan untuk mulai membaca pesan.</p>
          </div>
        )}
      </section>
    </div>
  );
}

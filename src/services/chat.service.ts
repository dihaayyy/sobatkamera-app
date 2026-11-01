import { apiFetch } from "@/lib/api";
import type { ApiConversation, ApiConversationList } from "@/types/navbar-api";
import type { ApiMessage, ApiMessagePage, StartConversationRequest } from "@/types/chat";

// Dipakai dari browser saja - token diambil otomatis dari cookie
export const chatService = {
  conversations: () => apiFetch<ApiConversationList>("/chats", { cache: "no-store" }),

  // Mulai percakapan baru, atau dapatkan yang sudah ada dengan user yang sama
  start: (data: StartConversationRequest) =>
    apiFetch<ApiConversation>("/chats", { method: "POST", body: data }),

  messages: (conversationId: string, query: { before?: string; limit?: number } = {}) =>
    apiFetch<ApiMessagePage>(`/chats/${encodeURIComponent(conversationId)}/messages`, {
      query,
      cache: "no-store",
    }),

  send: (conversationId: string, content: string) =>
    apiFetch<ApiMessage>(`/chats/${encodeURIComponent(conversationId)}/messages`, {
      method: "POST",
      body: { content },
    }),
};

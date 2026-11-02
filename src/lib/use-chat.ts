"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import type { NavbarData } from "@/lib/navbar-data";
import { mapConversation } from "@/lib/navbar-mappers";
import { queryKeys } from "@/lib/query-keys";
import { chatService } from "@/services/chat.service";
import type { ApiMessage, ApiMessagePage } from "@/types/chat";

const MESSAGES_POLL_MS = 5_000;
const CONVERSATIONS_POLL_MS = 15_000;
const PAGE_SIZE = 30;

type MessagePages = InfiniteData<ApiMessagePage, string | undefined>;

function syncNavbarChats(
  queryClient: QueryClient,
  userId: string | null,
  update: (chats: NavbarData["chats"]) => NavbarData["chats"]
) {
  queryClient.setQueryData<NavbarData>(queryKeys.navbar(userId), (previous) =>
    previous ? { ...previous, chats: update(previous.chats) } : previous
  );
}

export function useConversations() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuth();
  const userId = user?.user_id ?? null;

  return useQuery({
    queryKey: queryKeys.conversations(userId),
    queryFn: async () => {
      const result = await chatService.conversations();
      const chats = result.conversations.map(mapConversation);
      syncNavbarChats(queryClient, userId, () => chats);
      return chats;
    },
    enabled: isAuthenticated,
    staleTime: 0,
    refetchInterval: CONVERSATIONS_POLL_MS,
  });
}

// Pesan satu percakapan. 
// Halaman pertama = pesan terbaru - halaman berikutnya = lebih lama.
export function useMessages(conversationId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.user_id ?? null;

  return useInfiniteQuery({
    queryKey: queryKeys.messages(conversationId),
    queryFn: async ({ pageParam }) => {
      const page = await chatService.messages(conversationId, {
        before: pageParam,
        limit: PAGE_SIZE,
      });
      const markRead = <T extends { id: string; unread: number }>(chats: T[]) =>
        chats.map((chat) => (chat.id === conversationId ? { ...chat, unread: 0 } : chat));
      queryClient.setQueryData(queryKeys.conversations(userId), (chats?: NavbarData["chats"]) =>
        chats ? markRead(chats) : chats
      );
      syncNavbarChats(queryClient, userId, markRead);
      return page;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.has_more ? lastPage.messages[0]?.message_id : undefined,
    staleTime: 0,
    refetchInterval: MESSAGES_POLL_MS,
    select: flattenMessages,
  });
}

const flattenMessages = (data: MessagePages) =>
  [...data.pages].reverse().flatMap((page) => page.messages);

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (content: string) => chatService.send(conversationId, content),
    onSuccess: (message: ApiMessage) => {
      queryClient.setQueryData<MessagePages>(queryKeys.messages(conversationId), (data) => {
        if (!data || data.pages.length === 0) return data;
        const [newest, ...older] = data.pages;
        if (newest.messages.some((item) => item.message_id === message.message_id)) return data;
        return {
          ...data,
          pages: [{ ...newest, messages: [...newest.messages, message] }, ...older],
        };
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations(user?.user_id ?? null),
      });
    },
  });
}

export function useStartConversation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (target: { product_id: string } | { recipient_id: string }) =>
      chatService.start(target),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations(user?.user_id ?? null),
      }),
  });
}

export const queryKeys = {
  navbar: (userId: string | null) => ["navbar", userId] as const,
  conversations: (userId: string | null) => ["conversations", userId] as const,
  messages: (conversationId: string) => ["messages", conversationId] as const,
};

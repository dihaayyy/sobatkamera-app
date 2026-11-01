// GET /chats/:id/messages
export type ApiMessage = {
  message_id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
};

// Pesan urut kronologis - has_more = masih ada pesan yang lebih lama
export type ApiMessagePage = {
  messages: ApiMessage[];
  has_more: boolean;
};

// POST /chats: product_id (chat ke pemilik produk) atau recipient_id
export type StartConversationRequest = {
  product_id?: string;
  recipient_id?: string;
  message?: string;
};

"use client";

import { useRouter } from "next/navigation";
import { LoaderCircle, MessageSquareText } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api";
import { loginHrefForCurrentPage } from "@/lib/redirect";
import { useStartConversation } from "@/lib/use-chat";

// Tanpa productId (halaman toko), percakapan dibuka langsung ke pemilik toko
export default function ChatSellerButton({
  productId,
  ownerId,
}: {
  productId?: string;
  ownerId: string;
}) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const startConversation = useStartConversation();

  // Tidak bisa chat dengan diri sendiri
  if (user?.user_id === ownerId) return null;

  const handleClick = () => {
    if (!isAuthenticated) {
      router.push(loginHrefForCurrentPage());
      return;
    }
    startConversation.mutate(productId ? { product_id: productId } : { recipient_id: ownerId }, {
      onSuccess: (conversation) => router.push(`/chat?c=${conversation.conversation_id}`),
      onError: (error) =>
        toast.error(error instanceof ApiError ? error.message : "Chat tidak bisa dibuka."),
    });
  };

  // Tetap "sibuk" sampai halaman chat terbuka, supaya tidak diklik dua kali
  const busy = startConversation.isPending || startConversation.isSuccess;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy || isLoading}
      className="inline-flex items-center gap-2 rounded-lg border border-gray-900 px-3 py-1.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100 disabled:opacity-60"
    >
      {busy ? (
        <LoaderCircle className="h-4 w-4 animate-spin" />
      ) : (
        <MessageSquareText className="h-4 w-4" />
      )}
      Chat Penjual
    </button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Heart, LoaderCircle, Undo2, X } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import { useNavbarData } from "@/contexts/NavbarDataContext";
import { ApiError } from "@/lib/api";
import type { ProductCardData } from "@/types/product";

export type WishlistEntry = {
  card: ProductCardData;
  unavailable: boolean;
};

const UNDO_TIMEOUT_MS = 6000;

export default function WishlistGrid({ entries }: { entries: WishlistEntry[] }) {
  const router = useRouter();
  const { setWishlisted } = useNavbarData();
  const [removing, setRemoving] = useState<string | null>(null);
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [lastRemoved, setLastRemoved] = useState<ProductCardData | null>(null);
  const [isUndoing, setIsUndoing] = useState(false);
  const [error, setError] = useState("");
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearUndoTimer = () => {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = null;
  };

  useEffect(() => clearUndoTimer, []);

  const handleRemove = async (card: ProductCardData) => {
    setRemoving(card.id);
    setError("");
    try {
      await setWishlisted(card.id, false);
      setRemoved((previous) => new Set(previous).add(card.id));
      setLastRemoved(card);
      clearUndoTimer();
      undoTimer.current = setTimeout(() => setLastRemoved(null), UNDO_TIMEOUT_MS);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menghapus dari wishlist.");
    } finally {
      setRemoving(null);
    }
  };

  const handleUndo = async () => {
    if (!lastRemoved) return;
    clearUndoTimer();
    setIsUndoing(true);
    setError("");
    try {
      await setWishlisted(lastRemoved.id, true);
      setRemoved((previous) => {
        const next = new Set(previous);
        next.delete(lastRemoved.id);
        return next;
      });
      setLastRemoved(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal mengembalikan ke wishlist.");
    } finally {
      setIsUndoing(false);
    }
  };

  const visible = entries.filter(({ card }) => !removed.has(card.id));

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map(({ card, unavailable }) => (
          <div key={card.id} className="relative">
            <div className={unavailable ? "opacity-60" : undefined}>
              <ProductCard product={card} showWishlistButton={false} />
            </div>

            {unavailable && (
              <span className="pointer-events-none absolute top-14 left-3 rounded-full bg-gray-900/80 px-3 py-1 text-xs font-medium text-white">
                Sedang tidak tersedia
              </span>
            )}

            <button
              type="button"
              onClick={() => handleRemove(card)}
              disabled={removing === card.id}
              aria-label={`Hapus ${card.name} dari wishlist`}
              title="Hapus dari wishlist"
              className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition-transform hover:scale-110 disabled:opacity-60"
            >
              {removing === card.id ? (
                <LoaderCircle className="h-4 w-4 animate-spin text-gray-600" />
              ) : (
                <Heart className="h-4 w-4 fill-red-600 text-red-600" />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Notifikasi batal hapus */}
      {lastRemoved && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-4 bottom-6 z-50 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg"
        >
          <span className="min-w-0 flex-1 truncate">
            <span className="font-medium">{lastRemoved.name}</span> dihapus dari wishlist
          </span>
          <button
            type="button"
            onClick={handleUndo}
            disabled={isUndoing}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 font-semibold text-white underline-offset-2 hover:underline disabled:opacity-60"
          >
            {isUndoing ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Undo2 className="h-4 w-4" />
            )}
            Batalkan
          </button>
          <button
            type="button"
            onClick={() => {
              clearUndoTimer();
              setLastRemoved(null);
            }}
            aria-label="Tutup"
            className="shrink-0 rounded p-1 text-gray-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}

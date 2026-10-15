"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Camera, Check, MapPin, ShoppingCart, Star, Store } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { ProductCardData } from "@/types/product";

const actionBase =
  "flex h-9 items-center justify-center rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors";
const disabledAction =
  "pointer-events-none border border-gray-200 bg-gray-100 text-gray-400";

export default function ProductCard({ product }: { product: ProductCardData }) {
  const [justAdded, setJustAdded] = useState(false);
  const detailHref = `/product/${product.id}`;
  const canRent = product.rentPricePerDay !== undefined;
  const canBuy = product.sellPrice !== undefined;

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [justAdded]);

  // Dummy: nanti diganti dengan request ke API keranjang
  const handleAddToCart = () => setJustAdded(true);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-shadow hover:shadow-lg">
      <Link
        href={detailHref}
        className="relative block aspect-[4/3] overflow-hidden bg-white"
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="300px"
            className="object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-300">
            <Camera className="h-16 w-16" />
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-black px-3 py-1 text-xs text-white">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col border-t border-gray-200 bg-gray-50 p-4">
        <Link href={detailHref}>
          <h3 className="line-clamp-2 font-semibold text-gray-900 hover:underline">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-center gap-1 text-sm text-gray-600">
          {product.reviewCount > 0 ? (
            <>
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-gray-900">
                {product.rating}
              </span>
              <span>({product.reviewCount} ulasan)</span>
            </>
          ) : (
            <>
              <Star className="h-4 w-4 text-gray-300" />
              <span>Belum ada ulasan</span>
            </>
          )}
        </div>

        <div className="mt-1 flex items-center gap-1 text-sm text-gray-600">
          <Store className="h-4 w-4 shrink-0" />
          <span className="truncate">{product.owner}</span>
          {product.city && (
            <>
              <MapPin className="ml-1 h-4 w-4 shrink-0" />
              <span className="truncate">{product.city}</span>
            </>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="space-y-0.5">
            <p className="text-gray-900">
              {canRent ? (
                <>
                  <span className="text-lg font-bold">
                    {formatRupiah(product.rentPricePerDay!)}
                  </span>
                  <span className="text-sm text-gray-600"> /hari</span>
                </>
              ) : (
                <span className="text-sm text-gray-400">Tidak disewakan</span>
              )}
            </p>
            <p className="text-sm text-gray-600">
              {canBuy ? (
                <>
                  Beli:{" "}
                  <span className="font-semibold text-gray-900">
                    {formatRupiah(product.sellPrice!)}
                  </span>
                </>
              ) : (
                <span className="text-gray-400">Tidak dijual</span>
              )}
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleAddToCart}
              aria-label={`Tambahkan ${product.name} ke keranjang`}
              title="Tambahkan ke keranjang"
              className={`${actionBase} w-9 shrink-0 border ${
                justAdded
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-gray-900 bg-white text-gray-900 hover:bg-gray-100"
              }`}
            >
              {justAdded ? (
                <Check className="h-4 w-4" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
            </button>

            <Link
              href={`${detailHref}?mode=sewa`}
              aria-disabled={!canRent}
              tabIndex={canRent ? undefined : -1}
              className={`${actionBase} flex-1 px-2 ${
                canRent
                  ? "border border-gray-900 bg-white text-gray-900 hover:bg-gray-100"
                  : disabledAction
              }`}
            >
              Sewa
            </Link>

            <Link
              href={`${detailHref}?mode=beli`}
              aria-disabled={!canBuy}
              tabIndex={canBuy ? undefined : -1}
              className={`${actionBase} flex-1 px-2 ${
                canBuy
                  ? "border border-black bg-black text-white hover:bg-gray-800"
                  : disabledAction
              }`}
            >
              Beli Sekarang
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

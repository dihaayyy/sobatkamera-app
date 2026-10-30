"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Camera,
  Check,
  LoaderCircle,
  MapPin,
  ShoppingCart,
  Star,
  Store,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavbarData } from "@/contexts/NavbarDataContext";
import { ApiError } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import { formatDistance } from "@/lib/buyer-location";
import { loginHrefForCurrentPage } from "@/lib/redirect";
import type { ProductCardData } from "@/types/product";

const actionBase =
  "flex h-9 items-center justify-center rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors";
const disabledAction =
  "pointer-events-none border border-gray-200 bg-gray-100 text-gray-400";

export default function ProductCard({ product }: { product: ProductCardData }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useNavbarData();
  const [justAdded, setJustAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const detailHref = `/product/${product.id}`;
  const hasRentPrice = product.rentPricePerDay !== undefined;
  // Toko terlalu jauh dari pembeli: harga sewa tetap tampil, tapi tidak bisa disewa
  const canRent = hasRentPrice && !product.outOfRentalRange;
  const canBuy = product.sellPrice !== undefined;

  useEffect(() => {
    if (!justAdded && !error) return;
    const timer = setTimeout(() => {
      setJustAdded(false);
      setError(null);
    }, justAdded ? 1500 : 3000);
    return () => clearTimeout(timer);
  }, [justAdded, error]);

  // Dari kartu langsung: sewa 1 hari kalau bisa disewa, selain itu beli.
  // Lama sewa bisa diubah di halaman produk.
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      router.push(loginHrefForCurrentPage());
      return;
    }

    setIsAdding(true);
    setError(null);
    try {
      await addToCart(
        canRent
          ? { product_id: product.id, mode: "sewa", rental_days: 1 }
          : { product_id: product.id, mode: "beli" }
      );
      setJustAdded(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menambahkan ke keranjang.");
    } finally {
      setIsAdding(false);
    }
  };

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
        {product.distanceKm !== undefined && (
          <p className="mt-1 text-xs text-gray-500">
            ± {formatDistance(product.distanceKm)} dari lokasimu
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="space-y-0.5">
            <p className="text-gray-900">
              {hasRentPrice ? (
                <>
                  <span className={`text-lg font-bold ${canRent ? "" : "text-gray-400"}`}>
                    {formatRupiah(product.rentPricePerDay!)}
                  </span>
                  <span className="text-sm text-gray-600"> /hari</span>
                  {!canRent && (
                    <span className="ml-1.5 text-xs font-medium text-amber-700">
                      Di luar jangkauan sewa
                    </span>
                  )}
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
              disabled={isAdding || (!canRent && !canBuy)}
              aria-label={`Tambahkan ${product.name} ke keranjang`}
              title="Tambahkan ke keranjang"
              className={`${actionBase} w-9 shrink-0 border disabled:opacity-60 ${
                justAdded
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-gray-900 bg-white text-gray-900 hover:bg-gray-100"
              }`}
            >
              {isAdding ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : justAdded ? (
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
          {error && (
            <p role="alert" className="mt-2 text-xs text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

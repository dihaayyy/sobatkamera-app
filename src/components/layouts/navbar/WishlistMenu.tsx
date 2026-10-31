"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import NavDropdown, { MenuEmpty, MenuHeader, MenuThumb } from "./NavDropdown";
import { formatRupiah } from "@/lib/format";
import type { WishlistItem } from "@/lib/navbar-data";

export default function WishlistMenu({
  items,
  total,
}: {
  items: WishlistItem[];
  total: number;
}) {
  return (
    <NavDropdown
      label={`Wishlist${total ? `, ${total} produk` : ""}`}
      trigger={<Heart className="h-6 w-6" />}
      badge={total}
    >
      <MenuHeader title={`Wishlist (${total})`} href="/wishlist" />

      {items.length === 0 ? (
        <MenuEmpty>Belum ada produk di wishlist. Tekan ikon hati di produk untuk menyimpannya.</MenuEmpty>
      ) : (
        <>
          <ul className="max-h-[50vh] divide-y divide-gray-100 overflow-y-auto md:max-h-80">
            {items.map((item) => (
              <li key={item.id}>
                <Link href={item.href} className="flex gap-3 px-4 py-3 hover:bg-gray-50">
                  <MenuThumb image={item.image} alt={item.productName} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.productName}</span>
                    <span className="block truncate text-xs text-gray-500">{item.storeName}</span>
                    <span className="mt-1 block text-sm">
                      {item.rentPricePerDay !== undefined ? (
                        <span className="font-semibold">
                          {formatRupiah(item.rentPricePerDay)}
                          <span className="font-normal text-gray-500"> /hari</span>
                        </span>
                      ) : item.sellPrice !== undefined ? (
                        <span className="font-semibold">{formatRupiah(item.sellPrice)}</span>
                      ) : (
                        <span className="text-xs text-gray-400">Sedang tidak tersedia</span>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-200 px-4 py-3">
            <Link
              href="/wishlist"
              className="block rounded-lg border border-gray-900 py-2.5 text-center text-sm font-medium hover:bg-gray-100"
            >
              {total > items.length ? `Lihat semua (${total})` : "Lihat Wishlist"}
            </Link>
          </div>
        </>
      )}
    </NavDropdown>
  );
}

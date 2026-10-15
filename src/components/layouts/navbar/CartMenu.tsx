"use client";

import Link from "next/link";
import { useState } from "react";
import { Camera, ShoppingCart } from "lucide-react";
import NavDropdown, { MenuEmpty, MenuTabs } from "./NavDropdown";
import { formatRupiah } from "@/lib/format";
import {
  cartItemTotal,
  type CartItem,
  type WishlistItem,
} from "@/lib/navbar-data";

type Tab = "keranjang" | "wishlist";

function Thumb() {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
      <Camera className="h-5 w-5" />
    </span>
  );
}

export default function CartMenu({
  cart,
  wishlist,
}: {
  cart: CartItem[];
  wishlist: WishlistItem[];
}) {
  const [tab, setTab] = useState<Tab>("keranjang");
  const subtotal = cart.reduce((sum, item) => sum + cartItemTotal(item), 0);

  return (
    <NavDropdown
      label={`Keranjang${cart.length ? `, ${cart.length} barang` : ""}`}
      trigger={<ShoppingCart className="h-6 w-6" />}
      badge={cart.length}
    >
      <MenuTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { value: "keranjang", label: `Keranjang (${cart.length})` },
          { value: "wishlist", label: `Wishlist (${wishlist.length})` },
        ]}
      />

      {tab === "keranjang" &&
        (cart.length === 0 ? (
          <MenuEmpty>Keranjangmu masih kosong.</MenuEmpty>
        ) : (
          <>
            <ul className="max-h-[50vh] divide-y divide-gray-100 overflow-y-auto md:max-h-80">
              {cart.map((item) => (
                <li key={item.id} className="flex gap-3 px-4 py-3">
                  <Thumb />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.productName}</span>
                    <span className="block truncate text-xs text-gray-500">{item.storeName}</span>
                    <span className="mt-1 flex items-center justify-between gap-2 text-sm">
                      <span
                        className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                          item.mode === "sewa" ? "bg-gray-100 text-gray-700" : "bg-black text-white"
                        }`}
                      >
                        {item.mode === "sewa" ? `Sewa ${item.days ?? 1} hari` : "Beli"}
                      </span>
                      <span className="font-semibold">{formatRupiah(cartItemTotal(item))}</span>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-gray-200 px-4 py-3">
              <div className="mb-3 flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-bold">{formatRupiah(subtotal)}</span>
              </div>
              <Link
                href="/cart"
                className="block rounded-lg bg-black py-2.5 text-center text-sm font-medium text-white hover:bg-gray-800"
              >
                Lihat Keranjang
              </Link>
            </div>
          </>
        ))}

      {tab === "wishlist" &&
        (wishlist.length === 0 ? (
          <MenuEmpty>Belum ada produk di wishlist.</MenuEmpty>
        ) : (
          <>
            <ul className="max-h-[50vh] divide-y divide-gray-100 overflow-y-auto md:max-h-80">
              {wishlist.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className="flex gap-3 px-4 py-3 hover:bg-gray-50">
                    <Thumb />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{item.productName}</span>
                      <span className="block truncate text-xs text-gray-500">{item.storeName}</span>
                      <span className="mt-1 block text-sm">
                        {item.rentPricePerDay !== undefined && (
                          <span className="font-semibold">
                            {formatRupiah(item.rentPricePerDay)}
                            <span className="font-normal text-gray-500"> /hari</span>
                          </span>
                        )}
                        {item.rentPricePerDay === undefined && item.sellPrice !== undefined && (
                          <span className="font-semibold">{formatRupiah(item.sellPrice)}</span>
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
                Lihat Wishlist
              </Link>
            </div>
          </>
        ))}
    </NavDropdown>
  );
}

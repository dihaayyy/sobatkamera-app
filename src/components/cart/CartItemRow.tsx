"use client";

import Image from "next/image";
import Link from "next/link";
import { Camera, LoaderCircle, MapPinOff, Minus, Plus, Store, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { formatDistance } from "@/lib/buyer-location";
import {
  MAX_CART_QUANTITY,
  MAX_RENTAL_DAYS,
  canCheckout,
  isOutOfRange,
  lineTotal,
  quantityOf,
  rentalDaysOf,
  storeNameOf,
  type CartMode,
} from "@/lib/cart-checkout";
import { formatDate, formatRupiah } from "@/lib/format";
import { addDays } from "@/lib/rental";
import type { ApiCartItem } from "@/types/navbar-api";

// ---- Kelompok per toko ----

export function CartStoreSection({ items, children }: { items: ApiCartItem[]; children: ReactNode }) {
  const first = items[0];
  const store = first.product.owner.store;
  return (
    <section className="rounded-2xl border border-gray-200 bg-white">
      <h2 className="flex items-center gap-2 border-b border-gray-100 px-5 py-3 text-sm font-semibold text-gray-900">
        <Store className="h-4 w-4 text-gray-400" />
        {store ? (
          <Link href={`/toko/${encodeURIComponent(store.slug)}`} className="hover:underline">
            {storeNameOf(first)}
          </Link>
        ) : (
          storeNameOf(first)
        )}
        {store && store.kota !== "-" && (
          <span className="font-normal text-gray-500">· {store.kota}</span>
        )}
      </h2>
      <ul className="divide-y divide-gray-100">{children}</ul>
    </section>
  );
}

// ---- Bagian-bagian satu baris ----

function ModeToggle({
  item,
  busy,
  canSwitch,
  onChange,
}: {
  item: ApiCartItem;
  busy: boolean;
  canSwitch: boolean;
  onChange: (mode: CartMode) => void;
}) {
  const isRental = item.mode === "sewa";
  if (!canSwitch) {
    return (
      <span
        className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
          isRental ? "bg-gray-100 text-gray-700" : "bg-black text-white"
        }`}
      >
        {isRental ? "Sewa" : "Beli"}
      </span>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label={`Sewa atau beli ${item.product.nama_kamera}`}
      className="inline-flex rounded-lg border border-gray-300 p-0.5"
    >
      {(["sewa", "beli"] as const).map((option) => {
        const active = item.mode === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            disabled={busy}
            className={`rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
              active ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            {option === "sewa" ? "Sewa" : "Beli"}
          </button>
        );
      })}
    </div>
  );
}

// Harga satuan + label "tidak tersedia" / "naik dari" / "turun dari"
function PriceTags({ item }: { item: ApiCartItem }) {
  const unit = item.mode === "sewa" ? "/hari" : "";
  const changed = item.is_available && item.price_at_add !== null && item.price_at_add !== item.price;
  return (
    <>
      <span className="text-gray-600">
        {formatRupiah(item.price)}
        {unit}
      </span>
      {!item.is_available && (
        <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-700">
          Tidak tersedia
        </span>
      )}
      {changed && (
        <span
          className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
            item.price > item.price_at_add!
              ? "bg-amber-100 text-amber-800"
              : "bg-green-100 text-green-700"
          }`}
        >
          {item.price > item.price_at_add! ? "Naik" : "Turun"} dari {formatRupiah(item.price_at_add!)}
          {unit}
        </span>
      )}
    </>
  );
}

// Tombol - nilai + (dipakai untuk lama sewa dan jumlah beli)
function Stepper({
  label,
  value,
  busy,
  canDecrease,
  canIncrease,
  onChange,
  decreaseLabel,
  increaseLabel,
}: {
  label: string;
  value: number;
  busy: boolean;
  canDecrease: boolean;
  canIncrease: boolean;
  onChange: (next: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
}) {
  const stepButton = "flex h-8 w-8 items-center justify-center text-gray-700 disabled:opacity-40";
  return (
    <div className="flex items-center rounded-lg border border-gray-300">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={busy || !canDecrease}
        aria-label={decreaseLabel}
        className={stepButton}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="flex w-16 items-center justify-center text-sm font-medium text-gray-900">
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : label}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={busy || !canIncrease}
        aria-label={increaseLabel}
        className={stepButton}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// Jumlah unit untuk barang yang dibeli, dibatasi stok
function PurchaseQuantity({
  quantity,
  stock,
  busy,
  onQuantityChange,
}: {
  quantity: number;
  stock: number;
  busy: boolean;
  onQuantityChange: (quantity: number) => void;
}) {
  const max = Math.min(stock, MAX_CART_QUANTITY);
  return (
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <div>
        <span className="mb-1 block text-xs font-medium text-gray-600">Jumlah</span>
        <Stepper
          label={String(quantity)}
          value={quantity}
          busy={busy}
          canDecrease={quantity > 1}
          canIncrease={quantity < max}
          onChange={onQuantityChange}
          decreaseLabel="Kurangi jumlah"
          increaseLabel="Tambah jumlah"
        />
      </div>
      <p className={`pb-1.5 text-xs ${quantity > stock ? "font-medium text-red-700" : "text-gray-500"}`}>
        {quantity > stock
          ? `Stok tinggal ${stock}. Kurangi jumlahnya untuk checkout.`
          : `Stok ${stock}`}
      </p>
    </div>
  );
}

function RentalPeriod({
  days,
  startDate,
  today,
  busy,
  onStartDateChange,
  onDaysChange,
}: {
  days: number;
  startDate: string;
  today: string;
  busy: boolean;
  onStartDateChange: (date: string) => void;
  onDaysChange: (days: number) => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-gray-600">Mulai</span>
        <input
          type="date"
          required
          min={today}
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm text-gray-900 outline-none focus:border-gray-900"
        />
      </label>
      <div>
        <span className="mb-1 block text-xs font-medium text-gray-600">Lama sewa</span>
        <Stepper
          label={`${days} hari`}
          value={days}
          busy={busy}
          canDecrease={days > 1}
          canIncrease={days < MAX_RENTAL_DAYS}
          onChange={onDaysChange}
          decreaseLabel="Kurangi lama sewa"
          increaseLabel="Tambah lama sewa"
        />
      </div>
      <p className="pb-1.5 text-xs text-gray-500">
        {startDate ? `Dikembalikan ${formatDate(addDays(startDate, days))}` : "Isi tanggal mulai"}
      </p>
    </div>
  );
}

// ---- Satu baris ----

type CartItemRowProps = {
  item: ApiCartItem;
  selected: boolean;
  busy: boolean; // sedang diubah/dihapus
  canSwitchTo: (mode: CartMode) => boolean;
  startDate: string;
  today: string;
  onToggle: () => void;
  onRemove: () => void;
  onModeChange: (mode: CartMode) => void;
  onDaysChange: (days: number) => void;
  onQuantityChange: (quantity: number) => void;
  onStartDateChange: (date: string) => void;
};

export default function CartItemRow({
  item,
  selected,
  busy,
  canSwitchTo,
  startDate,
  today,
  onToggle,
  onRemove,
  onModeChange,
  onDaysChange,
  onQuantityChange,
  onStartDateChange,
}: CartItemRowProps) {
  const { product } = item;
  const isRental = item.mode === "sewa";
  const days = rentalDaysOf(item);
  const selectable = canCheckout(item);
  const reach = item.rental_reach;
  const productHref = `/product/${product.product_id}`;

  return (
    <li className="flex gap-3 px-5 py-4">
      <input
        type="checkbox"
        checked={selectable && selected}
        disabled={!selectable}
        onChange={onToggle}
        aria-label={`Pilih ${product.nama_kamera}`}
        className="mt-7 h-4 w-4 shrink-0 accent-black disabled:opacity-40"
      />
      <Link
        href={productHref}
        className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100 ${
          selectable ? "" : "opacity-60"
        }`}
      >
        {product.gambar ? (
          <Image src={product.gambar} alt={product.nama_kamera} fill sizes="80px" className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-gray-300">
            <Camera className="h-8 w-8" />
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link href={productHref} className="line-clamp-2 font-semibold text-gray-900 hover:underline">
            {product.nama_kamera}
          </Link>
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            aria-label={`Hapus ${product.nama_kamera} dari keranjang`}
            title="Hapus dari keranjang"
            className="shrink-0 rounded p-1 text-gray-400 transition-colors hover:text-red-600 disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
          <ModeToggle
            item={item}
            busy={busy}
            canSwitch={canSwitchTo(isRental ? "beli" : "sewa")}
            onChange={onModeChange}
          />
          <PriceTags item={item} />
        </div>

        {isOutOfRange(item) && reach && (
          <p className="mt-2 flex gap-1.5 text-xs text-amber-800">
            <MapPinOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              ± {formatDistance(reach.jarak_km ?? 0)} dari lokasimu, di luar jangkauan sewa toko
              (maks. {reach.radius_km} km).
              {canSwitchTo("beli") ? " Ganti ke Beli atau hapus." : ""}
            </span>
          </p>
        )}

        {isRental && selectable && (
          <RentalPeriod
            days={days}
            startDate={startDate}
            today={today}
            busy={busy}
            onStartDateChange={onStartDateChange}
            onDaysChange={onDaysChange}
          />
        )}

        {/* Tetap tampil walau stok kurang, supaya pembeli bisa menurunkan jumlahnya */}
        {!isRental && item.is_available && (
          <PurchaseQuantity
            quantity={quantityOf(item)}
            stock={item.stock}
            busy={busy}
            onQuantityChange={onQuantityChange}
          />
        )}
      </div>

      <p className="hidden shrink-0 text-right font-semibold text-gray-900 sm:block">
        {formatRupiah(lineTotal(item))}
      </p>
    </li>
  );
}

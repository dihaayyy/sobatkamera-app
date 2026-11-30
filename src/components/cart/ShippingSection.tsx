"use client";

import { LoaderCircle, Store, Truck } from "lucide-react";
import { formatWeight, rateLabel } from "@/lib/cart-checkout";
import type { ShippingRatesState } from "@/lib/use-shipping-rates";
import { rateKey } from "@/services/shipping.service";
import type { ShippingMethod } from "@/services/transaction.service";

export const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-gray-900";

const METHODS = [
  { value: "COURIER", label: "Kirim via kurir", icon: Truck },
  { value: "PICKUP", label: "Ambil di toko", icon: Store },
] as const;

function MethodPicker({
  value,
  onChange,
}: {
  value: ShippingMethod;
  onChange: (method: ShippingMethod) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {METHODS.map((option) => {
        const active = value === option.value;
        return (
          <label
            key={option.value}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "border-black bg-black text-white"
                : "border-gray-300 text-gray-900 hover:border-gray-900"
            }`}
          >
            <input
              type="radio"
              name="shipping_method"
              value={option.value}
              checked={active}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <option.icon className="h-4 w-4" />
            {option.label}
          </label>
        );
      })}
    </div>
  );
}

function CourierChoices({ shipping }: { shipping: ShippingRatesState }) {
  if (!shipping.validPostalCode) {
    return <p className="text-xs text-gray-500">Isi kode pos untuk melihat pilihan kurir.</p>;
  }
  if (shipping.loading) {
    return (
      <p className="flex items-center gap-1.5 text-sm text-gray-600">
        <LoaderCircle className="h-4 w-4 animate-spin" /> Mengecek ongkir...
      </p>
    );
  }
  if (shipping.error) {
    return (
      <p className="text-sm text-red-700">
        {shipping.error}{" "}
        <button type="button" onClick={shipping.reload} className="font-medium underline">
          Coba lagi
        </button>
      </p>
    );
  }

  return shipping.packages.map((pkg) => (
    <label key={pkg.seller_id} className="block">
      <span className="mb-1 block text-sm font-medium text-gray-900">
        Kurir dari {pkg.store_name ?? "toko"}
      </span>
      <span className="mb-1 block text-xs text-gray-500">
        {pkg.cart_item_ids.length} barang dalam satu paket · {formatWeight(pkg.weight_gram)}
      </span>
      <select
        value={shipping.choiceOf(pkg.seller_id)}
        onChange={(e) => shipping.choose(pkg.seller_id, e.target.value)}
        className={inputClass}
      >
        <option value="" disabled>
          Pilih kurir
        </option>
        {pkg.rates.map((rate) => (
          <option key={rateKey(rate)} value={rateKey(rate)}>
            {rateLabel(rate)}
          </option>
        ))}
      </select>
    </label>
  ));
}

type ShippingSectionProps = {
  method: ShippingMethod;
  onMethodChange: (method: ShippingMethod) => void;
  address: string;
  onAddressChange: (address: string) => void;
  postalCode: string;
  onPostalCodeChange: (postalCode: string) => void;
  shipping: ShippingRatesState;
};

export default function ShippingSection({
  method,
  onMethodChange,
  address,
  onAddressChange,
  postalCode,
  onPostalCodeChange,
  shipping,
}: ShippingSectionProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-medium text-gray-900">Pengiriman barang beli</legend>
      <MethodPicker value={method} onChange={onMethodChange} />

      {method === "PICKUP" ? (
        <p className="text-xs text-gray-500">
          Barang yang dibeli diambil sendiri di alamat toko setelah pesanan dikonfirmasi.
        </p>
      ) : (
        <>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-900">Alamat pengiriman</span>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => onAddressChange(e.target.value)}
              placeholder="Nama jalan, nomor rumah, kecamatan, kota"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-900">Kode pos</span>
            <input
              required
              inputMode="numeric"
              maxLength={5}
              value={postalCode}
              // Hanya angka, maksimal 5 digit
              onChange={(e) => onPostalCodeChange(e.target.value.replace(/\D/g, "").slice(0, 5))}
              placeholder="40135"
              className={inputClass}
            />
          </label>
          <CourierChoices shipping={shipping} />
        </>
      )}
    </fieldset>
  );
}

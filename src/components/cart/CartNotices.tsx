"use client";

// Pemberitahuan di sidebar checkout: lokasi belum dibagikan, harga atau ongkir berubah.
import type { ReactNode } from "react";
import { LoaderCircle, LocateFixed } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { useBuyerLocation } from "@/lib/use-buyer-location";
import type { PriceChange } from "@/services/cart.service";
import type { ShippingChange } from "@/services/shipping.service";

const noticeClass = "rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800";

// Daftar "lama -> baru" yang sama untuk perubahan harga & ongkir
function ChangeList({
  title,
  footer,
  rows,
}: {
  title: string;
  footer: string;
  rows: { key: string; label: ReactNode; oldText: string; newText: string }[];
}) {
  return (
    <div role="alert" className={noticeClass}>
      <p className="font-medium">{title}</p>
      <ul className="mt-1 space-y-0.5">
        {rows.map((row) => (
          <li key={row.key}>
            {row.label}: <span className="line-through">{row.oldText}</span> →{" "}
            <span className="font-semibold">{row.newText}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1">{footer}</p>
    </div>
  );
}

export function PriceChangeNotice({ changes }: { changes: PriceChange[] }) {
  return (
    <ChangeList
      title="Harga berubah sejak keranjang dibuka:"
      footer="Ringkasan sudah memakai harga terbaru. Periksa lagi, lalu checkout."
      rows={changes.map((change) => {
        const unit = change.mode === "sewa" ? "/hari" : "";
        return {
          key: change.cart_item_id,
          label: change.nama_kamera,
          oldText: `${formatRupiah(change.old_price)}${unit}`,
          newText: `${formatRupiah(change.new_price)}${unit}`,
        };
      })}
    />
  );
}

export function ShippingChangeNotice({ changes }: { changes: ShippingChange[] }) {
  return (
    <ChangeList
      title="Ongkir berubah sejak dicek:"
      footer="Ongkir terbaru sudah dimuat. Periksa lagi, lalu checkout."
      rows={changes.map((change) => ({
        key: change.seller_id,
        label: `${change.store_name ?? "Toko"} (${change.courier})`,
        oldText: formatRupiah(change.old_cost),
        newText: formatRupiah(change.new_cost),
      }))}
    />
  );
}

export function LocationNotice() {
  const { enable, isLocating, error } = useBuyerLocation();

  return (
    <div className={noticeClass}>
      <p>Beberapa toko hanya melayani sewa dalam radius tertentu. Bagikan lokasimu dulu.</p>
      <button
        type="button"
        onClick={enable}
        disabled={isLocating}
        className="mt-1.5 inline-flex items-center gap-1 font-medium text-amber-900 underline underline-offset-2 disabled:opacity-60"
      >
        {isLocating ? (
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <LocateFixed className="h-3.5 w-3.5" />
        )}
        Gunakan lokasiku
      </button>
      {error && <p className="mt-1 text-red-600">{error}</p>}
    </div>
  );
}

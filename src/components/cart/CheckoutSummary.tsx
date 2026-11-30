// Ringkasan biaya dan pilihan metode pembayaran di sidebar checkout.
import type { CartSummary, PaymentOption } from "@/lib/cart-checkout";
import { formatRupiah } from "@/lib/format";
import { DEPOSIT_RATE } from "@/lib/rental";
import { isCodCourier, type CheckoutPaymentMethod } from "@/services/transaction.service";
import { inputClass } from "./ShippingSection";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-gray-600">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function CostSummary({
  summary,
  shipping,
}: {
  summary: CartSummary;
  // Ditampilkan kalau barang beli dikirim via kurir; ongkir "-" sampai semua kurir dipilih
  shipping: { packageCount: number; ready: boolean } | null;
}) {
  return (
    <dl className="space-y-1 text-sm">
      {summary.rentCount > 0 && (
        <>
          <Row label={`Biaya sewa (${summary.rentCount} barang)`} value={formatRupiah(summary.rent)} />
          <Row
            label={`Deposit (${DEPOSIT_RATE * 100}%, dikembalikan)`}
            value={formatRupiah(summary.deposit)}
          />
        </>
      )}
      {summary.purchaseCount > 0 && (
        <Row label={`Harga beli (${summary.purchaseCount} barang)`} value={formatRupiah(summary.purchase)} />
      )}
      {shipping && (
        <Row
          label={`Ongkir${shipping.packageCount > 0 ? ` (${shipping.packageCount} paket)` : ""}`}
          value={shipping.ready ? formatRupiah(summary.shipping) : "-"}
        />
      )}
      <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-bold text-gray-900">
        <dt>Total tagihan</dt>
        <dd>{formatRupiah(summary.total)}</dd>
      </div>
    </dl>
  );
}

export function PaymentMethodField({
  options,
  value,
  onChange,
  total,
}: {
  options: PaymentOption[];
  value: CheckoutPaymentMethod;
  onChange: (method: CheckoutPaymentMethod) => void;
  total: number;
}) {
  return (
    <>
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-900">Metode pembayaran</span>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as CheckoutPaymentMethod)}
          className={inputClass}
        >
          {options.map((method) => (
            <option key={method.value} value={method.value} disabled={method.disabled}>
              {method.label}
            </option>
          ))}
        </select>
      </label>
      {isCodCourier(value) && (
        <p className="-mt-2 text-xs text-gray-500">
          Siapkan {formatRupiah(total)} untuk dibayar ke kurir saat paket sampai.
        </p>
      )}
    </>
  );
}

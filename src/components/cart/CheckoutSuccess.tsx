import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import type { CheckoutResult } from "@/services/cart.service";
import { isCodCourier } from "@/services/transaction.service";

// Langkah berikutnya untuk pembeli, sesuai cara bayarnya
function nextStep(result: CheckoutResult, deadline: string | null | undefined) {
  if (deadline) {
    return `Selesaikan pembayaran sebelum ${formatDateTime(deadline)} agar pesanan tidak dibatalkan otomatis.`;
  }
  if (result.sales.some((sale) => isCodCourier(sale.payment_method))) {
    return "Bayar ke kurir saat paket sampai. Tunggu toko menerima pesanan dan membuat resi.";
  }
  return "Bayar langsung ke toko saat mengambil barang. Tunggu konfirmasi dari toko.";
}

export default function CheckoutSuccess({ result }: { result: CheckoutResult }) {
  const orders = [
    ...result.rentals.map((rental) => ({
      id: rental.rental_transaction_id,
      href: `/orders/sewa/${rental.rental_transaction_id}`,
      label: "Sewa",
      deadline: rental.payment_deadline,
    })),
    ...result.sales.map((sale) => ({
      id: sale.sale_transaction_id,
      href: `/orders/beli/${sale.sale_transaction_id}`,
      label: "Beli",
      deadline: sale.payment_deadline,
    })),
  ];

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-6 text-center">
      <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
      <h2 className="mt-3 text-xl font-bold text-gray-900">Checkout berhasil!</h2>
      <p className="mt-1 text-sm text-gray-600">
        {orders.length} pesanan dibuat dengan total tagihan{" "}
        <span className="font-semibold text-gray-900">{formatRupiah(result.total_due)}</span>
        {result.rentals.length > 0 && " (sudah termasuk deposit sewa)"}
        {result.shipping_total > 0 && ` (termasuk ongkir ${formatRupiah(result.shipping_total)})`}.
      </p>
      <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
        {nextStep(result, orders[0]?.deadline)}
      </p>

      <ul className="mt-5 divide-y divide-gray-100 rounded-xl border border-gray-200 text-left text-sm">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={order.href}
              className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50"
            >
              <span className="font-medium text-gray-900">{orderCode(order.id)}</span>
              <span className="text-gray-500">{order.label} · Lihat detail</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href={result.rentals.length > 0 ? "/orders" : "/orders?type=beli"}
          className="inline-flex h-10 items-center rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
        >
          Lihat Pesanan Saya
        </Link>
        <Link
          href="/catalog"
          className="inline-flex h-10 items-center rounded-xl border border-gray-900 px-4 text-sm font-medium text-gray-900 hover:bg-gray-100"
        >
          Lanjut belanja
        </Link>
      </div>
    </div>
  );
}

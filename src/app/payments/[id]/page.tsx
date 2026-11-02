import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Camera, CircleCheck, CircleX, Clock, CreditCard, RefreshCw } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import { ApiError } from "@/lib/api";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import { ORDER_STATUS_BADGE } from "@/lib/orders";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { paymentService, type ApiPayment } from "@/services/payment.service";

export const metadata: Metadata = { title: "Pembayaran - SobatKamera" };

type PageProps = { params: Promise<{ id: string }> };

async function loadPayment(id: string): Promise<ApiPayment> {
  try {
    return await paymentService.get(id, await getServerToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    redirectIfUnauthorized(error, `/payments/${encodeURIComponent(id)}`);
  }
}

const STATUS_VIEW = {
  paid: {
    icon: CircleCheck,
    iconClass: "text-green-600",
    title: "Pembayaran berhasil",
  },
  pending: {
    icon: Clock,
    iconClass: "text-amber-500",
    title: "Menunggu pembayaran",
  },
  expired: {
    icon: CircleX,
    iconClass: "text-red-600",
    title: "Tagihan tidak berlaku lagi",
  },
} as const;

export default async function PaymentPage({ params }: PageProps) {
  const { id } = await params;
  const payment = await loadPayment(id);
  const view = STATUS_VIEW[payment.status];
  const Icon = view.icon;
  const activeOrders = payment.orders.filter((order) => order.status !== "cancelled");

  const description =
    payment.status === "paid"
      ? `Dibayar ${payment.paid_at ? formatDateTime(payment.paid_at) : ""}${
          payment.payment_channel ? ` lewat ${payment.payment_channel}` : ""
        }. Toko akan segera memproses pesananmu.`
      : payment.status === "pending"
        ? `Selesaikan pembayaran sebelum ${formatDateTime(payment.expires_at)}. Sudah bayar? Status diperbarui otomatis, atau cek lagi sebentar.`
        : activeOrders.length > 0
          ? "Tagihan ini dibatalkan karena salah satu pesanannya batal. Pesanan lain yang masih aktif bisa dibayar lagi dari detail pesanan."
          : "Batas waktu pembayaran sudah lewat, atau pesanannya dibatalkan.";

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-lg px-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center">
            <Icon className={`mx-auto h-12 w-12 ${view.iconClass}`} />
            <h1 className="mt-3 text-xl font-bold text-gray-900">{view.title}</h1>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {formatRupiah(Number(payment.amount))}
            </p>
            <p className="mt-2 text-sm text-gray-600">{description}</p>

            {payment.status === "pending" && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {payment.invoice_url && (
                  <a
                    href={payment.invoice_url}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
                  >
                    <CreditCard className="h-4 w-4" />
                    Lanjut bayar
                  </a>
                )}
                {/* Muat ulang halaman = backend mengecek status ke Xendit lagi */}
                <Link
                  href={`/payments/${encodeURIComponent(payment.payment_id)}`}
                  prefetch={false}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-900 px-4 text-sm font-medium text-gray-900 hover:bg-gray-100"
                >
                  <RefreshCw className="h-4 w-4" />
                  Cek status
                </Link>
              </div>
            )}

            <ul className="mt-6 divide-y divide-gray-100 rounded-xl border border-gray-200 text-left text-sm">
              {payment.orders.map((order) => {
                const badge = ORDER_STATUS_BADGE[order.status];
                return (
                  <li key={order.id}>
                    <Link
                      href={`/orders/${order.type}/${encodeURIComponent(order.id)}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        {order.product.gambar ? (
                          <Image
                            src={order.product.gambar}
                            alt={order.product.nama_kamera}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-gray-300">
                            <Camera className="h-5 w-5" />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-gray-900">
                          {order.product.nama_kamera}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {orderCode(order.id)} · {order.type === "sewa" ? "Sewa" : "Beli"} ·{" "}
                          {badge.label}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-gray-900">
                        {formatRupiah(Number(order.amount))}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <Link
              href="/orders"
              className="mt-6 inline-flex text-sm font-medium text-gray-900 underline underline-offset-4"
            >
              Lihat Pesanan Saya
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

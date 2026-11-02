import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarRange,
  Camera,
  CircleAlert,
  MapPin,
  MessageCircle,
  Receipt,
  Store,
  Truck,
} from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import CancelOrderButton from "@/components/orders/CancelOrderButton";
import OrderProgress from "@/components/orders/OrderProgress";
import {
  EmptyState,
  ErrorState,
  FilterChips,
  Pagination,
  StatusBadge,
  pageParam,
  singleParam,
} from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import {
  ORDER_STATUS_BADGE,
  amountDue,
  depositLabel,
  fromPurchase,
  fromRental,
  nextStepText,
  orderHref,
  paymentInfo,
  paymentMethodLabel,
  whatsappHref,
  type Order,
} from "@/lib/orders";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { orderService } from "@/services/order.service";
import type { TransactionStatus } from "@/services/transaction.service";
import type { PaginationMeta } from "@/types/product";

export const metadata: Metadata = { title: "Pesanan Saya - SobatKamera" };

const PAGE_SIZE = 10;

const STATUS_FILTERS: { value?: TransactionStatus; label: string }[] = [
  { value: undefined, label: "Semua" },
  { value: "pending", label: "Menunggu konfirmasi" },
  { value: "confirmed", label: "Diproses" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

type SearchParams = Record<string, string | string[] | undefined>;

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const type = singleParam(params.type) === "beli" ? "beli" : "sewa";
  const statusParam = singleParam(params.status);
  const status = STATUS_FILTERS.find((filter) => filter.value === statusParam)?.value;
  const page = pageParam(params.page);

  const hrefFor = (next: { type?: string; status?: TransactionStatus; page?: number }) => {
    const query = new URLSearchParams();
    if ((next.type ?? type) === "beli") query.set("type", "beli");
    if (next.status) query.set("status", next.status);
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/orders?${qs}` : "/orders";
  };

  let orders: Order[] = [];
  let meta: PaginationMeta | null = null;
  let errorMessage: string | null = null;
  try {
    const token = await getServerToken();
    const query = { status, page, limit: PAGE_SIZE };
    if (type === "sewa") {
      const result = await orderService.rentals(query, token);
      orders = result.rentals.map(fromRental);
      meta = result.meta;
    } else {
      const result = await orderService.purchases(query, token);
      orders = result.sales.map(fromPurchase);
      meta = result.meta;
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ status, page }));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat pesanan.";
  }

  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-4xl px-4">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Pesanan Saya</h1>
          <p className="mt-1 text-gray-600">Pantau sewa dan pembelianmu di sini.</p>

          <div className="mt-6 mb-4 inline-flex rounded-xl border border-gray-300 bg-white p-1">
            {(["sewa", "beli"] as const).map((option) => (
              <Link
                key={option}
                href={hrefFor({ type: option, status })}
                aria-current={type === option ? "page" : undefined}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
                  type === option ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {option === "sewa" ? "Sewa" : "Pembelian"}
              </Link>
            ))}
          </div>

          <FilterChips
            options={STATUS_FILTERS.map((filter) => ({
              label: filter.label,
              href: hrefFor({ status: filter.value }),
              active: filter.value === status,
            }))}
          />

          {errorMessage ? (
            <ErrorState message={errorMessage} />
          ) : orders.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title={status ? "Tidak ada pesanan dengan status ini" : "Belum ada pesanan"}
              description={
                type === "sewa"
                  ? "Kamera yang kamu sewa akan muncul di sini."
                  : "Kamera yang kamu beli akan muncul di sini."
              }
              action={
                <Link
                  href={`/catalog?tipe=${type}`}
                  className="inline-flex h-10 items-center rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
                >
                  {type === "sewa" ? "Cari kamera untuk disewa" : "Cari kamera untuk dibeli"}
                </Link>
              }
            />
          ) : (
            <>
              <ul className="space-y-4">
                {orders.map((order) => {
                  const badge = ORDER_STATUS_BADGE[order.status];
                  const store = order.product.owner.store;
                  const payment = paymentInfo(order, now);
                  const nextStep = nextStepText(order);
                  const waHref = whatsappHref(order);
                  const method = paymentMethodLabel(order.paymentMethod);

                  return (
                    <li key={order.id} className="rounded-2xl border border-gray-200 bg-white p-5">
                      {/* Kepala: kode, tanggal, status */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                        <Link
                          href={orderHref(order)}
                          className="text-xs font-medium text-gray-500 hover:text-gray-900 hover:underline"
                        >
                          {orderCode(order.id)} · {formatDateTime(order.createdAt)}
                        </Link>
                        <StatusBadge label={badge.label} tone={badge.tone} />
                      </div>

                      {/* Produk */}
                      <div className="mt-4 flex gap-4">
                        <Link
                          href={`/product/${order.product.product_id}`}
                          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100"
                        >
                          {order.product.gambar ? (
                            <Image
                              src={order.product.gambar}
                              alt={order.product.nama_kamera}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-gray-300">
                              <Camera className="h-8 w-8" />
                            </span>
                          )}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/product/${order.product.product_id}`}
                            className="line-clamp-2 font-semibold text-gray-900 hover:underline"
                          >
                            {order.product.nama_kamera}
                          </Link>
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                            <Store className="h-4 w-4 shrink-0 text-gray-400" />
                            <span className="truncate">
                              {store?.nama_toko ?? order.product.owner.name}
                              {store && store.kota !== "-" && ` · ${store.kota}`}
                            </span>
                          </p>
                          {order.period && (
                            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                              <CalendarRange className="h-4 w-4 shrink-0 text-gray-400" />
                              {formatDate(order.period.start)} – {formatDate(order.period.end)} (
                              {order.period.days} hari)
                            </p>
                          )}
                          {order.shippingAddress && (
                            <p className="mt-1 flex items-start gap-1.5 text-sm text-gray-600">
                              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                              <span className="line-clamp-2">{order.shippingAddress}</span>
                            </p>
                          )}
                        </div>
                        <div className="hidden text-right sm:block">
                          <p className="text-xs text-gray-500">Total tagihan</p>
                          <p className="text-lg font-bold text-gray-900">
                            {formatRupiah(amountDue(order))}
                          </p>
                        </div>
                      </div>

                      {/* Progres (pesanan yang tidak dibatalkan) */}
                      {order.status !== "cancelled" && (
                        <div className="mt-5">
                          <OrderProgress
                            type={order.type}
                            status={order.status}
                            fulfillment={order.fulfillment}
                            depositStatus={order.deposit?.status}
                          />
                          {nextStep && (
                            <p className="mt-4 flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                              {nextStep}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Rincian biaya & pembayaran */}
                      <dl className="mt-4 space-y-1 text-sm">
                        <div className="flex justify-between text-gray-600">
                          <dt>
                            {order.type === "sewa"
                              ? `Biaya sewa (${order.period?.days ?? 0} hari)`
                              : "Harga"}
                          </dt>
                          <dd>{formatRupiah(order.price)}</dd>
                        </div>
                        {order.deposit && (
                          <div className="flex justify-between gap-4 text-gray-600">
                            <dt>
                              Deposit{" "}
                              <span className="text-gray-400">
                                ({depositLabel(order)})
                              </span>
                            </dt>
                            <dd className="shrink-0">{formatRupiah(order.deposit.amount)}</dd>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-gray-100 pt-1 font-semibold text-gray-900 sm:hidden">
                          <dt>Total tagihan</dt>
                          <dd>{formatRupiah(amountDue(order))}</dd>
                        </div>
                      </dl>

                      <p
                        className={`mt-3 flex items-start gap-2 text-sm ${
                          payment.warning ? "text-amber-700" : "text-gray-600"
                        }`}
                      >
                        {payment.warning && <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
                        <span>
                          {method && `${method} · `}
                          {payment.text}
                        </span>
                      </p>

                      {/* Aksi */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-black px-3 text-sm font-medium text-white hover:bg-gray-800"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Hubungi toko
                          </a>
                        )}
                        <Link
                          href={orderHref(order)}
                          className="inline-flex h-9 items-center rounded-lg border border-gray-900 px-3 text-sm font-medium text-gray-900 hover:bg-gray-100"
                        >
                          Detail
                        </Link>
                        <Link
                          href={`/product/${order.product.product_id}`}
                          className="inline-flex h-9 items-center rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-900 hover:border-gray-900"
                        >
                          {order.status === "completed" || order.status === "cancelled"
                            ? order.type === "sewa"
                              ? "Sewa lagi"
                              : "Beli lagi"
                            : "Lihat produk"}
                        </Link>
                        {order.status === "pending" && (
                          <CancelOrderButton type={order.type} id={order.id} />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {meta && (
                <Pagination
                  meta={meta}
                  hrefForPage={(next) => hrefFor({ status, page: next })}
                />
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

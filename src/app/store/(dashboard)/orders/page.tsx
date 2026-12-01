import type { Metadata } from "next";
import Link from "next/link";
import { CalendarRange, MapPin, Receipt, Store, Truck, UserRound } from "lucide-react";
import OrderActions from "@/components/store/OrderActions";
import {
  EmptyState,
  ErrorState,
  FilterChips,
  PageTitle,
  Pagination,
  StatusBadge,
  pageParam,
  singleParam,
} from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import { packageUnits, withQuantity } from "@/lib/orders";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { sellerService } from "@/services/seller.service";
import {
  SHIPPING_STATUS_LABEL,
  isCodCourier,
  isOnlinePayment,
  type ApiShipment,
  type FulfillmentStatus,
  type TransactionStatus,
} from "@/services/transaction.service";
import type { PaginationMeta } from "@/types/product";
import type { ApiOwnerRental, ApiOwnerSale, DepositStatus } from "@/types/seller";

export const metadata: Metadata = { title: "Pesanan Masuk - SobatKamera" };

const PAGE_SIZE = 10;

const STATUS_FILTERS: { value?: TransactionStatus; label: string }[] = [
  { value: undefined, label: "Semua" },
  { value: "pending", label: "Pesanan baru" },
  { value: "confirmed", label: "Diproses" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
];

const STATUS_BADGE: Record<TransactionStatus, { label: string; tone: "amber" | "blue" | "green" | "red" }> = {
  pending: { label: "Pesanan baru", tone: "amber" },
  confirmed: { label: "Diproses", tone: "blue" },
  completed: { label: "Selesai", tone: "green" },
  cancelled: { label: "Dibatalkan", tone: "red" },
};

const FULFILLMENT_LABEL: Record<FulfillmentStatus, string> = {
  diproses: "Sedang disiapkan",
  siap_diambil: "Siap diambil di toko",
  diantar: "Sedang diantar",
  sampai: "Sudah diterima pembeli",
};

const DEPOSIT_LABEL: Record<DepositStatus, string> = {
  pending: "Deposit belum dibayar",
  paid: "Deposit sudah diterima",
  refunded: "Deposit sudah dikembalikan",
};

type Order = {
  type: "sewa" | "beli";
  id: string;
  productName: string;
  buyer: string;
  total: number;
  status: TransactionStatus;
  fulfillment: FulfillmentStatus;
  paidAt: string | null;
  paymentDeadline: string | null;
  onlinePayment: boolean; // dibayar lewat Xendit, ditandai lunas otomatis
  createdAt: string;
  // sewa
  period?: string;
  deposit?: { amount: number; status: DepositStatus };
  // beli
  shippingAddress?: string | null;
  // beli via kurir: satu kartu per paket (semua produk dari toko ini dalam satu checkout)
  shipment?: ApiShipment | null;
  codCourier?: boolean;
};

const fromRental = (rental: ApiOwnerRental): Order => ({
  type: "sewa",
  id: rental.rental_transaction_id,
  productName: rental.product.nama_kamera,
  buyer: rental.user.fullname || rental.user.name,
  total: Number(rental.total_harga),
  status: rental.status,
  fulfillment: rental.fulfillment_status,
  paidAt: rental.paid_at,
  paymentDeadline: rental.payment_deadline,
  onlinePayment: isOnlinePayment(rental.payment_method),
  createdAt: rental.created_at,
  period: `${formatDate(rental.tanggal_mulai)} – ${formatDate(rental.tanggal_selesai)}`,
  deposit: rental.deposit_amount
    ? { amount: Number(rental.deposit_amount), status: rental.deposit_status }
    : undefined,
});

const fromSale = (sale: ApiOwnerSale): Order => {
  const { shipment } = sale;
  // Paket kurir: nama semua produk & total barang + ongkir
  const items = shipment?.sales.filter((item) => item.status !== "cancelled" || sale.status === "cancelled");
  return {
    type: "beli",
    id: sale.sale_transaction_id,
    productName: items?.length
      ? items.map((item) => withQuantity(item.product.nama_kamera, item.quantity)).join(", ")
      : withQuantity(sale.product.nama_kamera, sale.quantity),
    buyer: sale.user.fullname || sale.user.name,
    total: shipment && items
      ? items.reduce((sum, item) => sum + Number(item.total_harga), 0) + Number(shipment.shipping_cost)
      : Number(sale.total_harga),
    status: sale.status,
    fulfillment: sale.fulfillment_status,
    paidAt: sale.paid_at,
    paymentDeadline: sale.payment_deadline,
    onlinePayment: isOnlinePayment(sale.payment_method),
    createdAt: sale.created_at,
    shippingAddress: shipment
      ? `${shipment.destination_address} (${shipment.destination_postal_code})`
      : sale.shipping_address,
    shipment,
    codCourier: isCodCourier(sale.payment_method),
  };
};

// Pesanan di paket yang sama cukup tampil sekali
const onePerPackage = (sales: ApiOwnerSale[]) => {
  const seen = new Set<string>();
  return sales.filter((sale) => {
    if (!sale.shipment) return true;
    if (seen.has(sale.shipment.shipment_id)) return false;
    seen.add(sale.shipment.shipment_id);
    return true;
  });
};

function paymentText(order: Order) {
  const via = order.onlinePayment ? " online" : "";
  if (order.codCourier) {
    return order.paidAt
      ? `COD lunas · dana diteruskan ${formatDateTime(order.paidAt)}`
      : "COD · dibayar pembeli ke kurir saat paket sampai";
  }
  if (order.paidAt) return `Sudah dibayar${via} · ${formatDateTime(order.paidAt)}`;
  if (order.paymentDeadline) {
    return `Menunggu pembayaran${via} · tenggat ${formatDateTime(order.paymentDeadline)}`;
  }
  return "Bayar saat ambil di toko";
}

type SearchParams = Record<string, string | string[] | undefined>;

export default async function StoreOrdersPage({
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
    const nextType = next.type ?? type;
    if (nextType === "beli") query.set("type", "beli");
    if (next.status) query.set("status", next.status);
    if (next.page && next.page > 1) query.set("page", String(next.page));
    const qs = query.toString();
    return qs ? `/store/orders?${qs}` : "/store/orders";
  };

  let orders: Order[] = [];
  let meta: PaginationMeta | null = null;
  let errorMessage: string | null = null;
  try {
    const token = await getServerToken();
    const query = { status, page, limit: PAGE_SIZE };
    if (type === "sewa") {
      const result = await sellerService.rentals(query, token);
      orders = result.rentals.map(fromRental);
      meta = result.meta;
    } else {
      const result = await sellerService.sales(query, token);
      orders = onePerPackage(result.sales).map(fromSale);
      meta = result.meta;
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, hrefFor({ status, page }));
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat pesanan.";
  }

  return (
    <>
      <PageTitle title="Pesanan Masuk" description="Terima, siapkan, dan selesaikan pesanan dari pembeli." />

      <div className="mb-4 inline-flex rounded-xl border border-gray-300 bg-white p-1">
        {(["sewa", "beli"] as const).map((option) => (
          <Link
            key={option}
            href={hrefFor({ type: option, status })}
            aria-current={type === option ? "page" : undefined}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
              type === option ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            {option === "sewa" ? "Sewa" : "Penjualan"}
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
          title="Belum ada pesanan"
          description={
            status
              ? "Tidak ada pesanan dengan status ini."
              : "Pesanan dari pembeli akan muncul di sini."
          }
        />
      ) : (
        <>
          <ul className="space-y-4">
            {orders.map((order) => {
              const badge = STATUS_BADGE[order.status];
              return (
                <li key={order.id} className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-500">
                        {orderCode(order.id)} · {formatDateTime(order.createdAt)}
                      </p>
                      <p className="mt-1 truncate text-lg font-semibold text-gray-900">
                        {order.productName}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge label={badge.label} tone={badge.tone} />
                      <p className="mt-1 text-lg font-bold text-gray-900">{formatRupiah(order.total)}</p>
                    </div>
                  </div>

                  <dl className="mt-3 grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 text-gray-400" />
                      <dt className="sr-only">Pembeli</dt>
                      <dd>{order.buyer}</dd>
                    </div>
                    {order.period && (
                      <div className="flex items-center gap-2">
                        <CalendarRange className="h-4 w-4 text-gray-400" />
                        <dt className="sr-only">Periode sewa</dt>
                        <dd>{order.period}</dd>
                      </div>
                    )}
                    {order.type === "beli" && !order.shipment && (
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4 text-gray-400" />
                        <dt className="sr-only">Pengiriman</dt>
                        <dd>Ambil di toko</dd>
                      </div>
                    )}
                    {order.shipment && (
                      <div className="flex items-start gap-2 sm:col-span-2">
                        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                        <dt className="sr-only">Kurir</dt>
                        <dd>
                          {order.shipment.courier_name} {order.shipment.courier_service_name} ·
                          ongkir {formatRupiah(Number(order.shipment.shipping_cost))} ·{" "}
                          {packageUnits(order.shipment)} barang ·{" "}
                          {order.shipment.tracking_number
                            ? `Resi ${order.shipment.tracking_number}`
                            : "resi dibuat setelah paket diterima"}
                        </dd>
                      </div>
                    )}
                    {order.shippingAddress && (
                      <div className="flex items-start gap-2 sm:col-span-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                        <dt className="sr-only">Alamat pengiriman</dt>
                        <dd>{order.shippingAddress}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
                    <span>{paymentText(order)}</span>
                    {order.shipment ? (
                      <span>Status paket: {SHIPPING_STATUS_LABEL[order.shipment.status]}</span>
                    ) : (
                      order.status === "confirmed" && (
                        <span>Pengiriman: {FULFILLMENT_LABEL[order.fulfillment]}</span>
                      )
                    )}
                    {order.deposit && (
                      <span>
                        {DEPOSIT_LABEL[order.deposit.status]} ({formatRupiah(order.deposit.amount)})
                      </span>
                    )}
                  </div>

                  <OrderActions
                    type={order.type}
                    id={order.id}
                    status={order.status}
                    fulfillment={order.fulfillment}
                    paid={Boolean(order.paidAt)}
                    payOnDelivery={order.paymentDeadline === null}
                    onlinePayment={order.onlinePayment}
                    hasDeposit={Boolean(order.deposit)}
                    depositStatus={order.deposit?.status}
                    courier={
                      order.shipment
                        ? {
                            shipmentId: order.shipment.shipment_id,
                            status: order.shipment.status,
                            itemCount: packageUnits(order.shipment),
                            cod: order.shipment.is_cod,
                            codRemitted: Boolean(order.shipment.cod_remitted_at),
                            simulation: order.shipment.provider === "mock",
                          }
                        : undefined
                    }
                  />
                </li>
              );
            })}
          </ul>
          {meta && <Pagination meta={meta} hrefForPage={(next) => hrefFor({ status, page: next })} />}
        </>
      )}
    </>
  );
}

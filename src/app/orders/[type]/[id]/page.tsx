import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarRange,
  Camera,
  ChevronLeft,
  CircleAlert,
  MapPin,
  MessageCircle,
  Star,
  Store,
  Truck,
} from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import CancelOrderButton from "@/components/orders/CancelOrderButton";
import ComplaintForm from "@/components/orders/ComplaintForm";
import OrderProgress from "@/components/orders/OrderProgress";
import PayNowButton from "@/components/orders/PayNowButton";
import ReviewForm from "@/components/orders/ReviewForm";
import { StatusBadge } from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { orderCode } from "@/lib/navbar-mappers";
import {
  ORDER_STATUS_BADGE,
  amountDue,
  canPayOnline,
  depositLabel,
  fromPurchase,
  fromRental,
  nextStepText,
  paymentInfo,
  paymentMethodLabel,
  packageUnits,
  whatsappHref,
  withQuantity,
} from "@/lib/orders";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { orderService } from "@/services/order.service";
import { SHIPPING_STATUS_LABEL, type ApiShipment } from "@/services/transaction.service";
import type { ApiMyOrderDetail, ApiOrderComplaint } from "@/types/order";

type PageProps = { params: Promise<{ type: string; id: string }> };

const COMPLAINT_STATUS: Record<
  ApiOrderComplaint["status"],
  { label: string; tone: "amber" | "blue" | "green" }
> = {
  menunggu: { label: "Menunggu respon toko", tone: "amber" },
  diproses: { label: "Sedang ditangani", tone: "blue" },
  selesai: { label: "Selesai", tone: "green" },
};

async function loadOrder(type: string, id: string): Promise<ApiMyOrderDetail> {
  if (type !== "sewa" && type !== "beli") notFound();
  try {
    return await orderService.detail(type, id, await getServerToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    redirectIfUnauthorized(error, `/orders/${type}/${encodeURIComponent(id)}`);
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `Pesanan ${orderCode(id)} - SobatKamera` };
}

function SectionCard({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-5">
      <h2 className="mb-4 font-semibold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

// Harga semua barang di paket
const packageGoods = (shipment: ApiShipment) => {
  const active = shipment.sales.filter((sale) => sale.status !== "cancelled");
  return (active.length > 0 ? active : shipment.sales).reduce(
    (sum, sale) => sum + Number(sale.total_harga),
    0
  );
};

// Paket kurir: kurir, resi, isi paket, dan riwayat pelacakan
function ShipmentTracking({ shipment }: { shipment: ApiShipment }) {
  const events = shipment.events ?? [];
  return (
    <div className="mt-4 rounded-xl border border-gray-200 p-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium text-gray-900">
            {shipment.courier_name} {shipment.courier_service_name}
            {shipment.etd && <span className="font-normal text-gray-500"> · estimasi {shipment.etd}</span>}
          </p>
          <p className="mt-0.5 text-gray-600">
            {shipment.tracking_number ? (
              <>
                Resi <span className="font-mono font-medium text-gray-900">{shipment.tracking_number}</span>
              </>
            ) : (
              "Resi dibuat setelah toko menerima paket"
            )}
          </p>
        </div>
        <StatusBadge
          label={SHIPPING_STATUS_LABEL[shipment.status]}
          tone={
            shipment.status === "delivered"
              ? "green"
              : shipment.status === "returned" || shipment.status === "cancelled"
                ? "red"
                : shipment.status === "awaiting_confirmation"
                  ? "amber"
                  : "blue"
          }
        />
      </div>

      <dl className="mt-3 space-y-1 text-gray-600">
        <div className="flex justify-between">
          <dt>Ongkir ({packageUnits(shipment)} barang dalam satu paket)</dt>
          <dd>{formatRupiah(Number(shipment.shipping_cost))}</dd>
        </div>
        {shipment.is_cod && shipment.cod_amount && (
          <div className="flex justify-between">
            <dt>COD dibayar ke kurir</dt>
            <dd className="font-medium text-gray-900">{formatRupiah(Number(shipment.cod_amount))}</dd>
          </div>
        )}
      </dl>
      {packageUnits(shipment) > 1 && (
        <p className="mt-2 text-xs text-gray-500">
          Isi paket:{" "}
          {shipment.sales
            .map((sale) => withQuantity(sale.product.nama_kamera, sale.quantity))
            .join(", ")}
        </p>
      )}

      {events.length > 0 && (
        <ol className="mt-4 space-y-2 border-l border-gray-200 pl-4">
          {[...events].reverse().map((event) => (
            <li key={event.event_id}>
              <p className="text-gray-900">{event.description ?? event.status}</p>
              <p className="text-xs text-gray-500">{formatDateTime(event.occurred_at)}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex" aria-label={`Rating ${rating} dari 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`h-5 w-5 ${value <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
        />
      ))}
    </div>
  );
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { type, id } = await params;
  const detail = await loadOrder(type, id);
  const order = detail.type === "sewa" ? fromRental(detail) : fromPurchase(detail);

  const badge = ORDER_STATUS_BADGE[order.status];
  const store = order.product.owner.store;
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const payment = paymentInfo(order, now);
  const payable = canPayOnline(order, now);
  const nextStep = nextStepText(order);
  const waHref = whatsappHref(order);
  const method = paymentMethodLabel(order.paymentMethod);
  const hasOpenComplaint = detail.complaints.some((complaint) => complaint.status !== "selesai");

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-4xl px-4">
          <Link
            href={order.type === "beli" ? "/orders?type=beli" : "/orders"}
            className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
          >
            <ChevronLeft className="h-4 w-4" />
            Pesanan Saya
          </Link>

          {/* Ringkasan */}
          <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-gray-900 md:text-2xl">
                  Pesanan {orderCode(order.id)}
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  {order.type === "sewa" ? "Sewa" : "Pembelian"} · dibuat{" "}
                  {formatDateTime(order.createdAt)}
                </p>
              </div>
              <StatusBadge label={badge.label} tone={badge.tone} />
            </div>

            <div className="mt-5 flex gap-4">
              <Link
                href={`/product/${order.product.product_id}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100"
              >
                {order.product.gambar ? (
                  <Image
                    src={order.product.gambar}
                    alt={order.product.nama_kamera}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-gray-300">
                    <Camera className="h-10 w-10" />
                  </span>
                )}
              </Link>
              <div className="min-w-0">
                <Link
                  href={`/product/${order.product.product_id}`}
                  className="text-lg font-semibold text-gray-900 hover:underline"
                >
                  {withQuantity(order.product.nama_kamera, order.quantity)}
                </Link>
                {order.period && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
                    <CalendarRange className="h-4 w-4 shrink-0 text-gray-400" />
                    {formatDate(order.period.start)} – {formatDate(order.period.end)} (
                    {order.period.days} hari)
                  </p>
                )}
              </div>
            </div>

            {order.status !== "cancelled" ? (
              <div className="mt-6">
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
            ) : (
              <p className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {payment.text}.
              </p>
            )}

            {order.status === "pending" && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <CancelOrderButton type={order.type} id={order.id} />
                <span className="text-xs text-gray-500">
                  Bisa dibatalkan selama toko belum mengonfirmasi.
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {/* Pembayaran */}
            <SectionCard title="Pembayaran">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <dt>
                    {order.type === "sewa"
                      ? `Biaya sewa (${order.period?.days ?? 0} hari)`
                      : order.quantity > 1
                        ? `Harga (${order.quantity} × ${formatRupiah(order.price / order.quantity)})`
                        : "Harga"}
                  </dt>
                  <dd>{formatRupiah(order.price)}</dd>
                </div>
                {order.deposit && (
                  <div className="flex justify-between gap-4 text-gray-600">
                    <dt>
                      Deposit
                      <span className="block text-xs text-gray-400">
                        {depositLabel(order)}
                      </span>
                    </dt>
                    <dd className="shrink-0">{formatRupiah(order.deposit.amount)}</dd>
                  </div>
                )}
                {order.shipment && (
                  <>
                    {order.shipment.sales.length > 1 && (
                      <div className="flex justify-between text-gray-600">
                        <dt>Barang lain di paket yang sama</dt>
                        <dd>{formatRupiah(packageGoods(order.shipment) - order.price)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-gray-600">
                      <dt>Ongkir {order.shipment.courier_name}</dt>
                      <dd>{formatRupiah(Number(order.shipment.shipping_cost))}</dd>
                    </div>
                  </>
                )}
                <div className="flex justify-between border-t border-gray-100 pt-1.5 font-semibold text-gray-900">
                  <dt>{order.shipment ? "Total paket" : "Total tagihan"}</dt>
                  <dd>
                    {formatRupiah(
                      order.shipment
                        ? packageGoods(order.shipment) + Number(order.shipment.shipping_cost)
                        : amountDue(order)
                    )}
                  </dd>
                </div>
              </dl>
              {order.status !== "cancelled" && (
                <p
                  className={`mt-4 flex items-start gap-2 text-sm ${
                    payment.warning ? "text-amber-700" : "text-gray-600"
                  }`}
                >
                  {payment.warning && <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
                  <span>
                    {method && `${method} · `}
                    {payment.text}
                  </span>
                </p>
              )}
              {payable && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <PayNowButton type={order.type} id={order.id} />
                </div>
              )}
            </SectionCard>

            {/* Toko & pengambilan/pengiriman */}
            <SectionCard title={order.type === "sewa" ? "Toko & pengambilan" : "Toko & pengiriman"}>
              <p className="flex items-center gap-2 font-medium text-gray-900">
                <Store className="h-4 w-4 text-gray-400" />
                {store?.nama_toko ?? order.product.owner.name}
              </p>
              {store?.alamat && (
                <p className="mt-2 flex items-start gap-2 text-sm text-gray-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  <span>
                    {store.alamat}
                    {store.kota !== "-" && `, ${store.kota}`}
                  </span>
                </p>
              )}
              {order.shippingAddress && (
                <p className="mt-2 flex items-start gap-2 text-sm text-gray-600">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  <span>
                    <span className="block text-xs text-gray-400">Dikirim ke</span>
                    {order.shippingAddress}
                    {order.shipment && ` (${order.shipment.destination_postal_code})`}
                  </span>
                </p>
              )}
              {order.type === "beli" && !order.shipment && (
                <p className="mt-2 text-sm text-gray-600">Diambil sendiri di toko.</p>
              )}
              {order.shipment && <ShipmentTracking shipment={order.shipment} />}
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white hover:bg-gray-800"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hubungi toko via WhatsApp
                </a>
              ) : (
                <p className="mt-4 text-xs text-gray-500">Toko belum mencantumkan nomor WhatsApp.</p>
              )}
            </SectionCard>
          </div>

          {/* Ulasan */}
          <div className="mt-4">
            <SectionCard id="ulasan" title="Ulasan">
              {detail.review ? (
                <div>
                  <Stars rating={detail.review.rating} />
                  {detail.review.comment && (
                    <p className="mt-2 text-sm text-gray-700">{detail.review.comment}</p>
                  )}
                  <p className="mt-2 text-xs text-gray-500">
                    Kamu mengulas produk ini pada {formatDate(detail.review.created_at)}.
                  </p>
                </div>
              ) : detail.can_review ? (
                <>
                  <p className="mb-3 text-sm text-gray-600">
                    Bagaimana pengalamanmu dengan {order.product.nama_kamera}? Ulasanmu membantu
                    pembeli lain.
                  </p>
                  <ReviewForm productId={order.product.product_id} />
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  {order.status === "cancelled"
                    ? "Pesanan yang dibatalkan tidak bisa diulas."
                    : "Ulasan bisa ditulis setelah pesanan selesai."}
                </p>
              )}
            </SectionCard>
          </div>

          {/* Komplain */}
          <div className="mt-4">
            <SectionCard id="komplain" title="Komplain">
              {detail.complaints.length > 0 && (
                <ul className="mb-4 space-y-3">
                  {detail.complaints.map((complaint) => {
                    const complaintBadge = COMPLAINT_STATUS[complaint.status];
                    return (
                      <li key={complaint.complaint_id} className="rounded-xl border border-gray-200 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="font-medium text-gray-900">{complaint.issue}</p>
                          <StatusBadge label={complaintBadge.label} tone={complaintBadge.tone} />
                        </div>
                        {complaint.description && (
                          <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
                            {complaint.description}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-gray-400">
                          Diajukan {formatDateTime(complaint.created_at)}
                        </p>
                        {complaint.response && (
                          <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm">
                            <p className="text-xs font-medium text-gray-500">Tanggapan toko</p>
                            <p className="mt-0.5 whitespace-pre-line text-gray-800">
                              {complaint.response}
                            </p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {detail.can_complain ? (
                <>
                  <p className="mb-3 text-sm text-gray-600">
                    Ada masalah dengan pesanan ini? Sampaikan ke toko, kami teruskan dan kamu akan
                    mendapat notifikasi saat toko menanggapi.
                  </p>
                  <ComplaintForm type={order.type} orderId={order.id} />
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  {hasOpenComplaint
                    ? "Komplainmu sedang ditangani. Kamu bisa mengajukan komplain baru setelah yang ini selesai."
                    : order.status === "cancelled"
                      ? "Pesanan yang dibatalkan tidak bisa dikomplain."
                      : "Komplain bisa diajukan setelah pesanan dikonfirmasi toko."}
                </p>
              )}
            </SectionCard>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

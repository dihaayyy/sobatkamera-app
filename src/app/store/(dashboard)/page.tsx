import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  MessageCircle,
  MessageSquareWarning,
  Package,
  PackageCheck,
  Plus,
  Receipt,
  ShoppingBag,
  Star,
  type LucideIcon,
} from "lucide-react";
import { PageTitle, PrimaryLink } from "@/components/store/StoreUI";
import { getMyStoreOnServer, getServerToken } from "@/lib/server-auth";
import { productService } from "@/services/product.service";
import { hasCompleteLocation } from "@/types/store";
import { sellerService } from "@/services/seller.service";

export const metadata: Metadata = { title: "Toko Saya - SobatKamera" };

// Ambil total dari meta pagination; gagal = null (kartu tampil "–")
async function total(load: () => Promise<{ meta: { total: number } }>) {
  try {
    return (await load()).meta.total;
  } catch {
    return null;
  }
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
  highlight,
}: {
  icon: LucideIcon;
  label: string;
  value: number | null;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group rounded-2xl border bg-white p-5 transition-colors hover:border-gray-900 ${
        highlight && value ? "border-gray-900" : "border-gray-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            highlight && value ? "bg-black text-white" : "bg-gray-100 text-gray-700"
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <ArrowRight className="h-4 w-4 text-gray-300 transition-colors group-hover:text-gray-900" />
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-900">{value ?? "–"}</p>
      <p className="mt-1 text-sm text-gray-600">{label}</p>
    </Link>
  );
}

export default async function StoreOverviewPage() {
  const store = (await getMyStoreOnServer())!;
  const token = await getServerToken();
  const one = { limit: 1 };

  const [
    newRentals,
    newSales,
    openComplaints,
    allProducts,
    pendingProducts,
    publishedProducts,
    reviews,
  ] = await Promise.all([
    total(() => sellerService.rentals({ ...one, status: "pending" }, token)),
    total(() => sellerService.sales({ ...one, status: "pending" }, token)),
    total(() => sellerService.complaints({ ...one, status: "menunggu" }, token)),
    total(() => productService.mine(one, token)),
    total(() => productService.mine({ ...one, status: "pending_verification" }, token)),
    total(() => productService.mine({ ...one, status: "published" }, token)),
    total(() => sellerService.reviews(one, token)),
  ]);

  return (
    <>
      <PageTitle
        title={`Halo, ${store.nama_toko}!`}
        description="Ringkasan tokomu hari ini."
        action={
          <PrimaryLink href="/store/products/new">
            <Plus className="h-4 w-4" />
            Tambah Produk
          </PrimaryLink>
        }
      />

      <section aria-labelledby="perlu-tindakan">
        <h2 id="perlu-tindakan" className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
          Perlu tindakan
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={Receipt}
            label="Pesanan sewa baru"
            value={newRentals}
            href="/store/orders?status=pending"
            highlight
          />
          <StatCard
            icon={ShoppingBag}
            label="Pesanan beli baru"
            value={newSales}
            href="/store/orders?type=beli&status=pending"
            highlight
          />
          <StatCard
            icon={MessageSquareWarning}
            label="Komplain menunggu tanggapan"
            value={openComplaints}
            href="/store/complaints?status=menunggu"
            highlight
          />
        </div>
      </section>

      <section aria-labelledby="produk-toko" className="mt-8">
        <h2 id="produk-toko" className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-500">
          Produk & ulasan
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Package} label="Total produk" value={allProducts} href="/store/products" />
          <StatCard icon={PackageCheck} label="Tayang di katalog" value={publishedProducts} href="/store/products?status=published" />
          <StatCard icon={Clock} label="Menunggu verifikasi" value={pendingProducts} href="/store/products?status=pending_verification" />
          <StatCard icon={Star} label="Ulasan diterima" value={reviews} href="/store/reviews" />
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">Profil toko</h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="h-4 w-4 text-gray-400" />
              {hasCompleteLocation(store)
                ? `${store.kota}, ${store.provinsi} · jangkauan sewa ${store.radius_sewa_km} km`
                : "Lokasi toko belum lengkap"}
              {store.alamat && ` · ${store.alamat}`}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
              <MessageCircle className="h-4 w-4 text-gray-400" />
              {store.no_whatsapp ? `+${store.no_whatsapp}` : "WhatsApp belum diisi"}
            </p>
            {store.deskripsi && <p className="mt-3 max-w-2xl text-sm text-gray-700">{store.deskripsi}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/toko/${encodeURIComponent(store.slug)}`}
              className="inline-flex h-10 items-center rounded-xl border border-gray-300 px-4 text-sm font-medium text-gray-900 hover:border-gray-900"
            >
              Lihat halaman toko
            </Link>
            <Link
              href="/store/settings"
              className="inline-flex h-10 items-center rounded-xl border border-gray-300 px-4 text-sm font-medium text-gray-900 hover:border-gray-900"
            >
              Ubah data toko
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

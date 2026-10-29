import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { CircleAlert } from "lucide-react";
import StoreNav from "@/components/store/StoreNav";
import StoreTabs from "@/components/store/StoreTabs";
import { getMyStoreOnServer, getServerToken } from "@/lib/server-auth";
import { productService } from "@/services/product.service";

// Jumlah produk menunggu verifikasi (titik merah di ikon ⓘ navbar penjual).
// Gagal dimuat tidak menghalangi dashboard tampil.
async function countPendingProducts() {
  try {
    const result = await productService.mine(
      { status: "pending_verification", limit: 1 },
      await getServerToken()
    );
    return result.meta.total;
  } catch {
    return 0;
  }
}

// Kerangka semua halaman dashboard penjual (/store, /store/products, ...).
// /store/activate sengaja di luar grup ini supaya tidak ikut dialihkan.
export default async function StoreDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const store = await getMyStoreOnServer();
  if (!store) redirect("/store/activate");

  const pendingCount = await countPendingProducts();

  return (
    <>
      <StoreNav store={store} pendingCount={pendingCount} />
      <main className="min-h-screen bg-gray-50 pt-24 pb-20">
        <div className="container mx-auto px-4">
          <StoreTabs />
          {!store.is_active && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Tokomu sedang dinonaktifkan oleh admin. Kamu belum bisa menambah
              produk baru. Hubungi admin SobatKamera untuk informasi lebih lanjut.
            </div>
          )}
          {children}
        </div>
      </main>
    </>
  );
}

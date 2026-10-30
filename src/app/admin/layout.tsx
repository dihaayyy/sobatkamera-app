import type { ReactNode } from "react";
import AdminNav from "@/components/admin/AdminNav";

// Kerangka semua halaman admin. Akses non-admin sudah dialihkan oleh middleware,
// dan backend tetap menolak request tanpa role ADMIN.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AdminNav />
      <main className="min-h-screen bg-gray-50 pt-24 pb-20">
        <div className="container mx-auto px-4">{children}</div>
      </main>
    </>
  );
}

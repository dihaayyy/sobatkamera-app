import { redirect } from "next/navigation";

// Saat ini panel admin baru berisi verifikasi produk
export default function AdminPage() {
  redirect("/admin/products");
}

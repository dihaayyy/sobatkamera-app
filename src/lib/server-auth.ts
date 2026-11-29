// Helper untuk Server Component yang butuh data milik user yang login.
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { storeService } from "@/services/store.service";

export async function getServerToken() {
  return (await cookies()).get("auth_token")?.value ?? null;
}

// Token ditolak backend (kedaluwarsa / sudah logout) -> ulangi login lalu kembali ke halaman ini
export function redirectIfUnauthorized(error: unknown, returnTo: string): never {
  if (error instanceof ApiError && error.status === 401) {
    redirect(`/login?redirect=${encodeURIComponent(returnTo)}`);
  }
  throw error;
}

// Toko milik user yang login (null = belum aktif).
// cache() membuat layout & halaman dalam satu request cukup memanggil API sekali.
export const getMyStoreOnServer = cache(async () => {
  const token = await getServerToken();
  try {
    return await storeService.getMine(token);
  } catch (error) {
    redirectIfUnauthorized(error, "/store");
  }
});

// Untuk halaman di dalam dashboard toko. Layout dan halaman dirender paralel,
// jadi halaman tidak bisa mengandalkan redirect di layout: cek sendiri di sini.
export async function requireMyStore() {
  const store = await getMyStoreOnServer();
  if (!store) redirect("/store/activate");
  return store;
}

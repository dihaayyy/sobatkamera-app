"use client";

// Kerangka khusus halaman auth. Komponen form (input, alert, tombol) ada di
// components/ui/form-field.tsx karena dipakai juga di halaman toko & produk.
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Camera, LoaderCircle, type LucideIcon } from "lucide-react";

// Kerangka halaman auth: ikon + judul di tengah, form di dalam kartu
export function AuthLayout({
  icon: Icon = Camera,
  title,
  subtitle,
  children,
  footer,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 px-4 py-6 sm:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>

      <main className="flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white">
              <Icon className="h-7 w-7" />
            </span>
            <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
            {subtitle && <div className="mt-2 text-gray-600">{subtitle}</div>}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            {children}

            {footer && (
              <div className="mt-6 border-t border-gray-200 pt-6 text-center text-sm text-gray-600">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

// Fallback <Suspense> untuk halaman yang membaca search params: layout tetap tampil
export function AuthLoading({ title }: { title: string }) {
  return (
    <AuthLayout title={title}>
      <div className="flex items-center gap-3 text-sm text-gray-500">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Memuat...
      </div>
    </AuthLayout>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="font-semibold text-gray-900 underline underline-offset-4 hover:text-gray-600"
    >
      {children}
    </Link>
  );
}

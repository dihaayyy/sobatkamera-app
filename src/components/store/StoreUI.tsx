// Potongan tampilan yang dipakai bersama oleh halaman dashboard penjual.
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, CircleAlert, type LucideIcon } from "lucide-react";
import type { PaginationMeta } from "@/types/product";

export function PageTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {description && <p className="mt-1 text-gray-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex h-10 items-center gap-2 rounded-xl bg-black px-4 text-sm font-medium text-white transition-colors hover:bg-gray-800"
    >
      {children}
    </Link>
  );
}

// Pilihan filter berbentuk chip - setiap chip adalah link ke query yang berbeda
export function FilterChips({
  options,
}: {
  options: { label: string; href: string; active: boolean; count?: number }[];
}) {
  return (
    <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
      {options.map((option) => (
        <Link
          key={option.label}
          href={option.href}
          aria-current={option.active ? "page" : undefined}
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
            option.active
              ? "border-black bg-black text-white"
              : "border-gray-300 bg-white text-gray-900 hover:border-gray-900"
          }`}
        >
          {option.label}
          {option.count !== undefined && (
            <span className={option.active ? "text-gray-300" : "text-gray-500"}>
              {option.count}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
      <Icon className="h-10 w-10 text-gray-400" />
      <p className="mt-4 font-semibold text-gray-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-gray-600">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="font-semibold">Data tidak bisa dimuat</p>
        <p className="mt-0.5">{message}</p>
      </div>
    </div>
  );
}

export function Pagination({
  meta,
  hrefForPage,
}: {
  meta: PaginationMeta;
  hrefForPage: (page: number) => string;
}) {
  if (meta.totalPages <= 1) return null;

  const arrow = (page: number, enabled: boolean, label: string, Icon: LucideIcon) =>
    enabled ? (
      <Link
        href={hrefForPage(page)}
        aria-label={label}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white hover:border-gray-900"
      >
        <Icon className="h-4 w-4" />
      </Link>
    ) : (
      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-300">
        <Icon className="h-4 w-4" />
      </span>
    );

  return (
    <nav aria-label="Halaman" className="mt-8 flex items-center justify-center gap-2">
      {arrow(meta.page - 1, meta.page > 1, "Halaman sebelumnya", ChevronLeft)}
      <span className="px-3 text-sm text-gray-700">
        Halaman <strong>{meta.page}</strong> dari {meta.totalPages}
      </span>
      {arrow(meta.page + 1, meta.page < meta.totalPages, "Halaman berikutnya", ChevronRight)}
    </nav>
  );
}

// Badge status kecil berwarna
export function StatusBadge({ label, tone }: { label: string; tone: "gray" | "amber" | "blue" | "green" | "red" }) {
  const tones = {
    gray: "bg-gray-100 text-gray-700",
    amber: "bg-amber-100 text-amber-800",
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    red: "bg-red-100 text-red-800",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {label}
    </span>
  );
}

// Baca angka halaman dari search params (default 1)
export const pageParam = (value: string | string[] | undefined) => {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

export const singleParam = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

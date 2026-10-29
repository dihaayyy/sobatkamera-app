"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Navigasi antar-bagian dashboard penjual
const TABS = [
  { href: "/store", label: "Ringkasan" },
  { href: "/store/products", label: "Produk" },
  { href: "/store/orders", label: "Pesanan Masuk" },
  { href: "/store/complaints", label: "Komplain" },
  { href: "/store/reviews", label: "Ulasan" },
  { href: "/store/settings", label: "Pengaturan Toko" },
];

const isActive = (pathname: string, href: string) =>
  href === "/store" ? pathname === "/store" : pathname.startsWith(href);

export default function StoreTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu toko"
      className="-mx-4 mb-6 flex gap-1 overflow-x-auto border-b border-gray-200 px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {TABS.map(({ href, label }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
              active
                ? "border-black text-gray-900"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

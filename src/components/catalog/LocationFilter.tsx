"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPin } from "lucide-react";
import type { Wilayah } from "@/services/geo.service";

const selectClass =
  "h-10 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none focus:border-gray-900 disabled:bg-gray-50 disabled:text-gray-400 sm:w-44";

// Filter lokasi toko: provinsi lalu kota/kabupaten (selalu cocok dengan data toko)
export default function LocationFilter({
  wilayah,
  provinsi,
  kota,
}: {
  wilayah: Wilayah;
  provinsi?: string;
  kota?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const kotaOptions = wilayah.find((item) => item.provinsi === provinsi)?.kota ?? [];

  const apply = (changes: { provinsi?: string; kota?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <MapPin className="hidden h-4 w-4 text-gray-500 sm:block" aria-hidden />
      <select
        aria-label="Filter provinsi"
        value={provinsi ?? ""}
        onChange={(event) => apply({ provinsi: event.target.value, kota: undefined })}
        className={selectClass}
      >
        <option value="">Semua provinsi</option>
        {wilayah.map((item) => (
          <option key={item.provinsi} value={item.provinsi}>
            {item.provinsi}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter kota/kabupaten"
        value={kota ?? ""}
        onChange={(event) => apply({ kota: event.target.value })}
        disabled={!provinsi}
        className={selectClass}
      >
        <option value="">{provinsi ? "Semua kota/kab." : "Pilih provinsi dulu"}</option>
        {kotaOptions.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}

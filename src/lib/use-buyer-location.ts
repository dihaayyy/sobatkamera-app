"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  clearBuyerLocation,
  requestCurrentPosition,
  saveBuyerLocation,
} from "@/lib/buyer-location";

// Aktifkan/hapus lokasi pembeli, lalu render ulang halaman server dengan cookie terbaru
export function useBuyerLocation() {
  const router = useRouter();
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enable = async () => {
    setIsLocating(true);
    setError(null);
    try {
      saveBuyerLocation(await requestCurrentPosition());
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lokasi tidak bisa dideteksi.");
    } finally {
      setIsLocating(false);
    }
  };

  const disable = () => {
    clearBuyerLocation();
    setError(null);
    router.refresh();
  };

  return { enable, disable, isLocating, error };
}

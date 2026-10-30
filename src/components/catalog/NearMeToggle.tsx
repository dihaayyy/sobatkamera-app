"use client";

import { LoaderCircle, LocateFixed, X } from "lucide-react";
import { useBuyerLocation } from "@/lib/use-buyer-location";

// Tombol "Terdekat dariku": urutkan katalog dari toko terdekat
export default function NearMeToggle({ active }: { active: boolean }) {
  const { enable, disable, isLocating, error } = useBuyerLocation();

  return (
    <div className="flex flex-col gap-1">
      {active ? (
        <span className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-black bg-black pl-3 pr-1 text-sm font-medium text-white">
          <LocateFixed className="h-4 w-4" />
          Terdekat dariku
          <button
            type="button"
            onClick={disable}
            aria-label="Hapus lokasiku"
            title="Hapus lokasiku"
            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={enable}
          disabled={isLocating}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-900 hover:border-gray-900 disabled:opacity-60"
        >
          {isLocating ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <LocateFixed className="h-4 w-4" />
          )}
          Terdekat dariku
        </button>
      )}
      {error && (
        <p role="alert" className="max-w-xs text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

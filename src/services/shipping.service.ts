import { ApiError, apiFetch } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";
import type { ApiShipment } from "@/services/transaction.service";

export type ShippingRate = {
  courier_code: string;
  courier_name: string;
  service_code: string;
  service_name: string;
  price: number;
  etd: string;
  cod: boolean; // kurir mendukung COD untuk rute ini
};

// Satu paket per toko
export type ShippingPackageRates = {
  seller_id: string;
  store_name: string | null;
  cart_item_ids: string[];
  item_count: number; // jumlah unit di paket (qty dijumlahkan)
  weight_gram: number;
  rates: ShippingRate[];
};

export type ShippingRatesResult = { provider: string; packages: ShippingPackageRates[] };

export type ShippingChange = {
  seller_id: string;
  store_name: string | null;
  courier: string;
  old_cost: number;
  new_cost: number;
};

// 409 dari checkout: ongkir berubah sejak dicek
export function shippingChangesOf(error: unknown): ShippingChange[] | null {
  if (!(error instanceof ApiError) || error.status !== 409) return null;
  const changes = (error.details as { shipping_changes?: ShippingChange[] } | undefined)
    ?.shipping_changes;
  return Array.isArray(changes) && changes.length > 0 ? changes : null;
}

export const rateKey = (rate: Pick<ShippingRate, "courier_code" | "service_code">) =>
  `${rate.courier_code}:${rate.service_code}`;

export const shippingService = {
  rates: (data: { cart_item_ids: string[]; postal_code: string; buyer_location?: Coordinates }) =>
    apiFetch<ShippingRatesResult>("/shipping/rates", { method: "POST", body: data }),

  config: (token?: string | null) =>
    apiFetch<{ provider: string; simulation: boolean }>("/shipping/config", {
      token,
      cache: "no-store",
    }),

  // Mode simulasi: kurir palsu maju ke status berikutnya, atau paket diretur
  simulate: (shipmentId: string, outcome: "next" | "return") =>
    apiFetch<ApiShipment>(`/shipping/shipments/${encodeURIComponent(shipmentId)}/simulate`, {
      method: "POST",
      body: { outcome },
    }),
};

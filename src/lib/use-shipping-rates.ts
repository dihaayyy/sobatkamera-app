"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import type { Coordinates } from "@/lib/buyer-location";
import { POSTAL_CODE_PATTERN } from "@/lib/cart-checkout";
import {
  rateKey,
  shippingService,
  type ShippingPackageRates,
  type ShippingRatesResult,
} from "@/services/shipping.service";

type Options = {
  enabled: boolean; // ada item beli & pembeli memilih kurir
  items: { cart_item_id: string; quantity: number }[]; // item beli yang dicentang
  postalCode: string;
  buyerLocation: Coordinates | null;
};

export function useShippingRates({ enabled, items, postalCode, buyerLocation }: Options) {
  const cartItemIds = items.map((item) => item.cart_item_id);
  const [rates, setRates] = useState<{ key: string; result: ShippingRatesResult } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [version, setVersion] = useState(0); // naikkan untuk memuat ulang
  const [choice, setChoice] = useState<Record<string, string>>({}); // seller_id -> rateKey

  const validPostalCode = POSTAL_CODE_PATTERN.test(postalCode);

  const key = [
    items
      .map((item) => `${item.cart_item_id}x${item.quantity}`)
      .sort()
      .join(","),
    postalCode,
    buyerLocation ? `${buyerLocation.lat},${buyerLocation.lng}` : "",
    version,
  ].join("|");

  useEffect(() => {
    if (!enabled || !validPostalCode) return;
    let cancelled = false; // abaikan jawaban request lama kalau input sudah berubah
    shippingService
      .rates({
        cart_item_ids: cartItemIds,
        postal_code: postalCode,
        ...(buyerLocation && { buyer_location: buyerLocation }),
      })
      .then((result) => {
        if (!cancelled) setRates({ key, result });
      })
      .catch((err) => {
        if (!cancelled) {
          setError({ key, message: err instanceof ApiError ? err.message : "Gagal mengecek ongkir." });
        }
      });
    return () => {
      cancelled = true;
    };
    // key sudah mewakili barang, kode pos, lokasi, dan permintaan muat ulang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, validPostalCode, key]);

  const packages: ShippingPackageRates[] = enabled && rates?.key === key ? rates.result.packages : [];
  const errorMessage = enabled && error?.key === key ? error.message : null;
  const chosenRate = (pkg: ShippingPackageRates) =>
    pkg.rates.find((rate) => rateKey(rate) === choice[pkg.seller_id]);
  const allChosen = packages.length > 0 && packages.every((pkg) => chosenRate(pkg));

  return {
    validPostalCode,
    packages,
    loading: enabled && validPostalCode && rates?.key !== key && !errorMessage,
    error: errorMessage,
    reload: () => setVersion((value) => value + 1),

    choiceOf: (sellerId: string) => choice[sellerId] ?? "",
    choose: (sellerId: string, value: string) =>
      setChoice((previous) => ({ ...previous, [sellerId]: value })),
    chosenRate,
    allChosen,
    allCod: allChosen && packages.every((pkg) => chosenRate(pkg)?.cod),
    total: packages.reduce((sum, pkg) => sum + (chosenRate(pkg)?.price ?? 0), 0),

    // Bentuk yang dikirim ke POST /cart/checkout (panggil hanya kalau allChosen)
    toCheckoutCouriers: () =>
      packages.map((pkg) => {
        const rate = chosenRate(pkg)!;
        return {
          seller_id: pkg.seller_id,
          courier_code: rate.courier_code,
          service_code: rate.service_code,
          expected_cost: rate.price,
        };
      }),
  };
}

export type ShippingRatesState = ReturnType<typeof useShippingRates>;

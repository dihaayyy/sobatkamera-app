import type { Metadata } from "next";
import { cookies } from "next/headers";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import CartCheckout from "@/components/cart/CartCheckout";
import { ErrorState } from "@/components/store/StoreUI";
import { ApiError } from "@/lib/api";
import { BUYER_LOCATION_COOKIE, parseBuyerLocation } from "@/lib/buyer-location";
import { getServerToken, redirectIfUnauthorized } from "@/lib/server-auth";
import { cartService } from "@/services/cart.service";
import type { ApiCartItem } from "@/types/navbar-api";

export const metadata: Metadata = { title: "Keranjang - SobatKamera" };

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const buyer = parseBuyerLocation((await cookies()).get(BUYER_LOCATION_COOKIE)?.value);
  const pilih = (await searchParams).pilih;
  const preselected = typeof pilih === "string" && pilih ? [pilih] : undefined;
  let items: ApiCartItem[] = [];
  let errorMessage: string | null = null;
  try {
    const cart = await cartService.get(await getServerToken(), buyer);
    items = cart.items;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirectIfUnauthorized(error, "/cart");
    }
    errorMessage = error instanceof ApiError ? error.message : "Gagal memuat keranjang.";
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pt-36 pb-20 md:pt-24">
        <div className="container mx-auto max-w-6xl px-4">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Keranjang</h1>
          <p className="mt-1 text-gray-600">
            Sewa dan beli beberapa kamera sekaligus dalam satu checkout.
          </p>

          <div className="mt-8">
            {errorMessage ? (
              <ErrorState message={errorMessage} />
            ) : (
              <CartCheckout items={items} buyerLocation={buyer} preselected={preselected} />
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

import { test as base, expect, type BrowserContext, type Page } from "@playwright/test";
import {
  apiActivateStore,
  apiCreateProduct,
  apiLogin,
  apiSetProductStatus,
  BUYER_NEARBY,
  type ProductSeed,
  type Session,
} from "./api";
import { createUser } from "./db";
import { WEB_URL } from "./env";
import { resetRateLimits } from "./redis";

type Account = { email: string; name: string; password: string };

// Login tanpa lewat form: pasang cookie yang sama dengan yang dibuat AuthContext
export const signIn = async (context: BrowserContext, session: Session) => {
  await context.addCookies([
    { name: "auth_token", value: session.token, url: WEB_URL },
    {
      name: "user_data",
      value: encodeURIComponent(JSON.stringify(session.user)),
      url: WEB_URL,
    },
  ]);
};

// Lokasi pembeli disimpan di cookie (lat,lng), sama seperti tombol "lokasi saya"
export const shareBuyerLocation = (context: BrowserContext, coords = BUYER_NEARBY) =>
  context.addCookies([
    { name: "lokasi_pembeli", value: encodeURIComponent(`${coords.lat},${coords.lng}`), url: WEB_URL },
  ]);

type Fixtures = {
  // Membuat akun terverifikasi baru (unik per test) lalu login lewat API
  makeAccount: (label: string, role?: "USER" | "ADMIN") => Promise<Account & { session: Session }>;
  // Penjual dengan toko aktif + satu produk yang sudah tayang di katalog
  sellerWithProduct: (product: ProductSeed) => Promise<{
    seller: Account & { session: Session };
    productId: string;
  }>;
};

export const test = base.extend<Fixtures & { _isolation: void }>({
  // Jalan otomatis di setiap test: reset rate limit & blokir resource pihak ketiga
  _isolation: [
    async ({ context }, use) => {
      await resetRateLimits();
      // Tile peta & foto Unsplash tidak relevan untuk test dan membuat run lambat/flaky
      await context.route(/basemaps\.cartocdn\.com|tile\.openstreetmap\.org|images\.unsplash\.com/, (route) =>
        route.abort(),
      );
      await use();
    },
    { auto: true },
  ],

  makeAccount: async ({}, use) => {
    await use(async (label, role = "USER") => {
      const account = await createUser(label, role);
      const session = await apiLogin(account.email, account.password);
      return { ...account, session };
    });
  },

  sellerWithProduct: async ({ makeAccount }, use) => {
    await use(async (product) => {
      const seller = await makeAccount("seller");
      await apiActivateStore(seller.session.token, `Toko E2E ${Date.now().toString().slice(-6)}`);
      const { product_id } = await apiCreateProduct(seller.session.token, product);
      const admin = await makeAccount("admin", "ADMIN");
      await apiSetProductStatus(admin.session.token, product_id, "published");
      return { seller, productId: product_id };
    });
  },
});

export { expect };

// Pesan error form. Next.js juga punya elemen role="alert" (route announcer), jadi dikecualikan.
export const formAlert = (page: Page) =>
  page.locator('[role="alert"]:not(#__next-route-announcer__)');

// Nama produk unik supaya pencarian katalog tidak tertukar dengan data lain
export const uniqueName = (base: string) => `${base} E2E-${Date.now().toString(36)}`;

// Tanggal YYYY-MM-DD, n hari dari hari ini (zona waktu lokal, sama seperti input date)
export const dateFromToday = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

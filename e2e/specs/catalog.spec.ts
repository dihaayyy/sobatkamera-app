import { expect, test, uniqueName } from "../support/fixtures";

test.describe("Katalog (tamu)", () => {
  test("tamu bisa mencari produk dari header dan membuka detailnya", async ({ page, sellerWithProduct }) => {
    const name = uniqueName("Sony A7 III");
    const { productId } = await sellerWithProduct({
      nama_kamera: name,
      harga_sewa_per_hari: 150_000,
      stok_sewa: 2,
    });

    await page.goto("/");
    const search = page.locator('input[name="q"]').first();
    await search.fill(name);
    await search.press("Enter");

    await expect(page).toHaveURL(/\/catalog\?q=/);
    await page.getByRole("link", { name }).first().click();

    await expect(page).toHaveURL(new RegExp(`/product/${productId}`));
    await expect(page.getByRole("heading", { name })).toBeVisible();
  });

  test("tamu yang mau menyewa diarahkan ke login lalu kembali ke produk", async ({
    page,
    sellerWithProduct,
  }) => {
    const { productId } = await sellerWithProduct({
      nama_kamera: uniqueName("Fujifilm X-T4"),
      harga_sewa_per_hari: 120_000,
      stok_sewa: 1,
    });

    await page.goto(`/product/${productId}`);
    await page.getByRole("button", { name: "Masuk untuk menyewa" }).click();

    await expect(page).toHaveURL(new RegExp(`/login\\?redirect=%2Fproduct%2F${productId}`));
  });

  test("produk yang belum diverifikasi admin tidak tampil di katalog", async ({ page, makeAccount }) => {
    const { apiActivateStore, apiCreateProduct } = await import("../support/api");
    const seller = await makeAccount("seller-pending");
    await apiActivateStore(seller.session.token, "Toko E2E Pending");
    const name = uniqueName("Canon R6 Pending");
    await apiCreateProduct(seller.session.token, {
      nama_kamera: name,
      harga_sewa_per_hari: 200_000,
      stok_sewa: 1,
    });

    await page.goto(`/catalog?q=${encodeURIComponent(name)}`);
    await expect(page.getByRole("link", { name })).toHaveCount(0);
  });
});

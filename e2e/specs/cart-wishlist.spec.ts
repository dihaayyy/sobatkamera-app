import { expect, signIn, test, uniqueName } from "../support/fixtures";

test.describe("Keranjang & wishlist", () => {
  test("pembeli menambah produk ke keranjang lalu checkout (ambil & bayar di toko)", async ({
    browser,
    page,
    context,
    makeAccount,
    sellerWithProduct,
  }) => {
    const productName = uniqueName("Canon EF 50mm");
    const { seller, productId } = await sellerWithProduct({
      nama_kamera: productName,
      harga_jual: 1_800_000,
      stok_jual: 1,
    });
    const buyer = await makeAccount("buyer-cart");
    await signIn(context, buyer.session);

    await page.goto(`/product/${productId}`);
    await page.getByRole("button", { name: "Tambah ke keranjang" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Ditambahkan ke keranjang." })).toBeVisible();

    await page.goto("/cart");
    await expect(page.getByText(productName)).toBeVisible();
    // Default-nya kirim via kurir (lihat courier-checkout.spec); di sini diambil di toko
    // Radio-nya tersembunyi secara visual; pembeli mengklik kartu labelnya
    await page.locator("label").filter({ hasText: "Ambil di toko" }).click();
    await expect(page.getByRole("radio", { name: "Ambil di toko" })).toBeChecked();
    await expect(page.getByLabel("Alamat pengiriman")).toHaveCount(0);
    await page.getByLabel("Metode pembayaran").selectOption("bayar_di_tempat");
    await page.getByRole("button", { name: /Checkout \(1\)/ }).click();

    await expect(page.getByRole("heading", { name: "Checkout berhasil!" })).toBeVisible();

    // Pesanan masuk ke dashboard penjual dan keranjang pembeli kosong
    const sellerContext = await browser.newContext();
    await signIn(sellerContext, seller.session);
    const sellerPage = await sellerContext.newPage();
    await sellerPage.goto("/store/orders?type=beli"); // tab "Penjualan"; default-nya tab Sewa
    const order = sellerPage.getByRole("listitem").filter({ hasText: productName });
    await expect(order).toContainText(buyer.name);
    await expect(order).toContainText("Ambil di toko");
    await expect(order).toContainText("Bayar saat ambil di toko");
    await sellerContext.close();

    await page.goto("/cart");
    await expect(page.getByText(productName)).toHaveCount(0);
  });

  test("pembeli menyimpan dan menghapus produk dari wishlist", async ({
    page,
    context,
    makeAccount,
    sellerWithProduct,
  }) => {
    const productName = uniqueName("Rode VideoMic");
    const { productId } = await sellerWithProduct({
      nama_kamera: productName,
      harga_jual: 900_000,
      stok_jual: 3,
    });
    const buyer = await makeAccount("buyer-wishlist");
    await signIn(context, buyer.session);

    await page.goto(`/product/${productId}`);
    await page.getByRole("button", { name: "Tambah ke wishlist" }).click();
    await expect(page.getByRole("button", { name: "Hapus dari wishlist" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.goto("/wishlist");
    await expect(page.getByText(productName)).toBeVisible();

    await page.goto(`/product/${productId}`);
    await page.getByRole("button", { name: "Hapus dari wishlist" }).click();
    await expect(page.getByRole("button", { name: "Tambah ke wishlist" })).toBeVisible();
    await page.goto("/wishlist");
    await expect(page.getByText(productName)).toHaveCount(0);
  });

  test("penjual tidak bisa membeli produknya sendiri", async ({ page, context, sellerWithProduct }) => {
    const { seller, productId } = await sellerWithProduct({
      nama_kamera: uniqueName("Tas Kamera"),
      harga_jual: 250_000,
      stok_jual: 1,
    });
    await signIn(context, seller.session);

    await page.goto(`/product/${productId}`);
    await expect(page.getByText("Ini produk milikmu.", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: "Beli Sekarang" })).toHaveCount(0);
  });
});

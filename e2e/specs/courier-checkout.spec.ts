import { latestSaleId } from "../support/db";
import { expect, signIn, test, uniqueName } from "../support/fixtures";

// Agregator pengiriman berjalan dalam mode simulasi (SHIPPING_PROVIDER=mock, default):
// ongkir dihitung lokal dan status kurir digerakkan dengan tombol "Simulasi" di dashboard toko,
// yang mengirim webhook bertanda tangan lewat jalur yang sama dengan agregator sungguhan.
test.describe("Checkout produk jual via kurir", () => {
  test("pembeli memilih kurir + COD, toko menerima notifikasi & paket, kurir mengantar, COD lunas", async ({
    browser,
    page,
    context,
    makeAccount,
    sellerWithProduct,
  }) => {
    const productName = uniqueName("Fujifilm X-T30");
    const { seller, productId } = await sellerWithProduct({
      nama_kamera: productName,
      harga_jual: 9_500_000,
      stok_jual: 1,
    });
    const buyer = await makeAccount("buyer-courier");
    await signIn(context, buyer.session);

    // 1. "Beli Sekarang" membuka checkout dengan barang ini saja
    await page.goto(`/product/${productId}`);
    await page.getByRole("button", { name: "Beli Sekarang" }).click();
    await expect(page).toHaveURL(/\/cart\?pilih=/);

    // 2. Kirim via kurir (default): alamat + kode pos -> pilihan kurir & ongkir
    await page.getByLabel("Alamat pengiriman").fill("Jl. Dago No. 45, Coblong, Kota Bandung");
    await page.getByLabel("Kode pos").fill("40135");
    const courier = page.getByLabel(/^Kurir dari /);
    await expect(courier).toBeVisible();
    await courier.selectOption("jne:REG"); // JNE Reguler, mendukung COD
    await expect(page.getByText(/^Ongkir \(1 paket\)/)).toBeVisible();

    await page.getByLabel("Metode pembayaran").selectOption("cod_kurir");
    await page.getByRole("button", { name: /Checkout \(1\)/ }).click();

    await expect(page.getByRole("heading", { name: "Checkout berhasil!" })).toBeVisible();
    await expect(page.getByText(/termasuk ongkir/)).toBeVisible();
    await expect(page.getByText(/Bayar ke kurir saat paket sampai/)).toBeVisible();

    // 3. Toko menerima paket (resi dibuat), lalu kurir simulasi mengantar sampai dana COD diteruskan
    const sellerContext = await browser.newContext();
    await signIn(sellerContext, seller.session);
    const sellerPage = await sellerContext.newPage();
    sellerPage.on("dialog", (dialog) => dialog.accept()); // konfirmasi window.confirm

    // Notifikasi pesanan beli baru beserta totalnya; kliknya membuka tab Penjualan
    await sellerPage.goto("/store");
    await sellerPage.getByRole("button", { name: /^Notifikasi, \d+ belum dibaca/ }).click();
    await sellerPage
      .getByRole("link")
      .filter({ hasText: /Pesanan pembelian baru · Rp\s?9\.500\.000/ })
      .filter({ hasText: productName })
      .click();
    await expect(sellerPage).toHaveURL(/\/store\/orders\?type=beli$/);

    const order = sellerPage.getByRole("listitem").filter({ hasText: productName });
    await expect(order).toContainText("JNE Reguler");
    await expect(order).toContainText("COD");
    // Pesanan kurir tidak punya tombol "Kirim Barang"/"Siap Diambil" manual
    await expect(order.getByRole("button", { name: "Kirim Barang" })).toHaveCount(0);

    for (const step of [
      "Terima Paket (1 barang)",
      "Simulasi: kurir menjemput paket",
      "Simulasi: paket dalam perjalanan",
      "Simulasi: paket sampai",
      "Simulasi: dana COD diteruskan",
      "Tandai Selesai",
    ]) {
      const button = order.getByRole("button", { name: step, exact: true });
      await expect(button).toBeEnabled();
      await button.click();
      await expect(button).toHaveCount(0); // halaman di-refresh, langkah berikutnya muncul
    }
    await expect(order).toContainText(/Resi JNEMOCK\d+/);
    await expect(order).toContainText("COD lunas");
    await sellerContext.close();

    // 4. Pembeli melihat resi, riwayat pelacakan, dan status lunas
    const saleId = await latestSaleId(buyer.email);
    expect(saleId).toBeTruthy();
    await page.goto(`/orders/beli/${saleId}`);
    await expect(page.getByText(/JNEMOCK\d+/)).toBeVisible();
    await expect(page.getByText("Paket sudah diterima pembeli")).toBeVisible();
    await expect(page.getByText(/COD lunas/)).toBeVisible();
  });

  test("COD ditolak: paket retur, pesanan batal, stok kembali", async ({
    browser,
    page,
    context,
    makeAccount,
    sellerWithProduct,
  }) => {
    const productName = uniqueName("Canon EOS M50");
    const { seller, productId } = await sellerWithProduct({
      nama_kamera: productName,
      harga_jual: 6_000_000,
      stok_jual: 1,
    });
    const buyer = await makeAccount("buyer-cod-reject");
    await signIn(context, buyer.session);

    await page.goto(`/product/${productId}`);
    await page.getByRole("button", { name: "Beli Sekarang" }).click();
    await page.getByLabel("Alamat pengiriman").fill("Jl. Cihampelas No. 10, Kota Bandung");
    await page.getByLabel("Kode pos").fill("40131");
    await page.getByLabel(/^Kurir dari /).selectOption("jne:REG");
    await page.getByLabel("Metode pembayaran").selectOption("cod_kurir");
    await page.getByRole("button", { name: /Checkout \(1\)/ }).click();
    await expect(page.getByRole("heading", { name: "Checkout berhasil!" })).toBeVisible();

    const sellerContext = await browser.newContext();
    await signIn(sellerContext, seller.session);
    const sellerPage = await sellerContext.newPage();
    sellerPage.on("dialog", (dialog) => dialog.accept());
    await sellerPage.goto("/store/orders?type=beli");
    const order = sellerPage.getByRole("listitem").filter({ hasText: productName });

    for (const step of [
      "Terima Paket (1 barang)",
      "Simulasi: kurir menjemput paket",
      "Simulasi: COD ditolak, paket retur",
    ]) {
      const button = order.getByRole("button", { name: step, exact: true });
      await button.click();
      await expect(button).toHaveCount(0);
    }
    await expect(order).toContainText("Dibatalkan");
    await expect(order).toContainText("Dikembalikan ke toko");
    await sellerContext.close();

    // Stok kembali: produk bisa dibeli lagi
    await page.goto(`/product/${productId}`);
    await expect(page.getByRole("button", { name: "Beli Sekarang" })).toBeEnabled();
  });
});

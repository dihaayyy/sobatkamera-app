import { apiActivateStore, apiCreateProduct, STORE_LOCATION } from "../support/api";
import { expect, signIn, test, uniqueName } from "../support/fixtures";

test.describe("Penjual & verifikasi admin", () => {
  test("penjual membuka toko, menambah produk, admin menerima notifikasi & memverifikasi, produk tampil di katalog", async ({
    browser,
    page,
    context,
    makeAccount,
  }) => {
    const seller = await makeAccount("seller-onboard");
    const admin = await makeAccount("admin", "ADMIN");
    const productName = uniqueName("Sony ZV-E10");

    // Lokasi penjual dari "Gunakan lokasi saya"; geocoding (Nominatim) di-mock supaya
    // test tidak bergantung pada layanan pihak ketiga
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: STORE_LOCATION.lat, longitude: STORE_LOCATION.lng });
    await context.route("**/api/v1/geo/search**", (route) =>
      route.fulfill({
        json: { status: true, message: "ok", data: { ...STORE_LOCATION, label: "Kota Bandung" } },
      }),
    );
    await context.route("**/api/v1/geo/reverse**", (route) =>
      route.fulfill({
        json: { status: true, message: "ok", data: { alamat: "Jl. Braga, Sumur Bandung" } },
      }),
    );
    await signIn(context, seller.session);

    // 1. Aktifkan toko
    await page.goto("/store");
    await expect(page).toHaveURL(/\/store\/activate/);
    await page.getByLabel("Nama toko").fill("Toko E2E Onboarding");
    await page.getByLabel("Provinsi").selectOption("Jawa Barat");
    await page.getByLabel("Kota/kabupaten").selectOption("Kota Bandung");
    await page.getByRole("button", { name: "Gunakan lokasi saya" }).click();
    await page.getByLabel("Alamat pengambilan barang").fill("Jl. Braga No. 10, Sumur Bandung");
    await page.getByRole("button", { name: "Aktifkan Toko" }).click();

    // 2. Tambah produk
    await expect(page).toHaveURL(/\/store\/products\/new/);
    await page.getByLabel("Nama produk").fill(productName);
    await page.getByLabel("Kategori").selectOption("kamera");
    await page.getByLabel("Deskripsi").fill("Kamera vlog, lengkap dengan baterai cadangan dan charger.");
    await page.getByLabel("Harga sewa per hari (Rp)").fill("90000");
    await page.getByLabel("Stok").fill("2");
    await page.getByRole("button", { name: "Tambah Produk" }).click();

    await expect(page).toHaveURL(/\/store\/products\?created=1/);
    await expect(page.getByText(productName)).toBeVisible();

    // Sebelum diverifikasi, produk belum tampil untuk publik
    const guest = await browser.newPage();
    await guest.goto(`/catalog?q=${encodeURIComponent(productName)}`);
    await expect(guest.getByRole("link", { name: productName })).toHaveCount(0);

    // 3. Admin mendapat notifikasi produk baru di lonceng; kliknya membuka halaman verifikasi
    const adminContext = await browser.newContext();
    await signIn(adminContext, admin.session);
    const adminPage = await adminContext.newPage();
    await adminPage.goto("/admin");
    const bell = adminPage.getByRole("button", { name: /^Notifikasi, \d+ belum dibaca/ });
    await expect(bell).toBeVisible();
    await bell.click();
    await adminPage
      .getByRole("link")
      .filter({ hasText: "Produk baru menunggu verifikasi" })
      .filter({ hasText: productName })
      .click();
    await expect(adminPage).toHaveURL(/\/admin\/products$/);

    // 4. Admin memverifikasi
    const row = adminPage.getByRole("listitem").filter({ hasText: productName });
    await row.getByRole("button", { name: "Verifikasi" }).click();
    await expect(row).toHaveCount(0); // keluar dari tab "menunggu verifikasi"

    // 5. Produk tampil di katalog
    await guest.reload();
    await expect(guest.getByRole("link", { name: productName }).first()).toBeVisible();
    await adminContext.close();
  });

  test("admin menolak produk dengan alasan, penjual melihat alasannya", async ({
    browser,
    page,
    context,
    makeAccount,
  }) => {
    const seller = await makeAccount("seller-rejected");
    const admin = await makeAccount("admin", "ADMIN");
    const productName = uniqueName("Lensa Abal");
    const reason = "Foto tidak jelas, mohon unggah foto barang asli dari beberapa sisi.";

    await apiActivateStore(seller.session.token, "Toko E2E Ditolak");
    await apiCreateProduct(seller.session.token, {
      nama_kamera: productName,
      harga_jual: 1_500_000,
      stok_jual: 1,
    });

    const adminContext = await browser.newContext();
    await signIn(adminContext, admin.session);
    const adminPage = await adminContext.newPage();
    await adminPage.goto("/admin/products");
    const row = adminPage.getByRole("listitem").filter({ hasText: productName });
    await row.getByRole("button", { name: "Tolak", exact: true }).click();
    await row.getByLabel(/Alasan menolak/).fill(reason);
    await row.getByRole("button", { name: "Tolak produk" }).click();
    await expect(row).toHaveCount(0);
    await adminContext.close();

    await signIn(context, seller.session);
    await page.goto("/store/products");
    await expect(page.getByText(`Alasan: ${reason}`)).toBeVisible();
  });

  test("alasan penolakan yang terlalu pendek ditolak di form admin", async ({ browser, makeAccount }) => {
    const seller = await makeAccount("seller-short-reason");
    const admin = await makeAccount("admin", "ADMIN");
    const productName = uniqueName("Tripod Pendek");
    await apiActivateStore(seller.session.token, "Toko E2E Alasan");
    await apiCreateProduct(seller.session.token, { nama_kamera: productName, harga_jual: 300_000, stok_jual: 1 });

    const adminContext = await browser.newContext();
    await signIn(adminContext, admin.session);
    const adminPage = await adminContext.newPage();
    await adminPage.goto("/admin/products");
    const row = adminPage.getByRole("listitem").filter({ hasText: productName });
    await row.getByRole("button", { name: "Tolak", exact: true }).click();
    await row.getByLabel(/Alasan menolak/).fill("jelek");
    await row.getByRole("button", { name: "Tolak produk" }).click();

    await expect(row.getByText(/Alasan minimal 10 karakter/)).toBeVisible();
    await adminContext.close();
  });
});

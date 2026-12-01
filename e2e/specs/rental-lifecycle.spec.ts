import type { Page } from "@playwright/test";
import { latestRentalId } from "../support/db";
import {
  dateFromToday,
  expect,
  shareBuyerLocation,
  signIn,
  test,
  uniqueName,
} from "../support/fixtures";

const fillRentalDates = (page: Page, startInDays: number, endInDays: number) =>
  expect(async () => {
    await page.getByLabel("Mulai").fill(dateFromToday(startInDays));
    await page.getByLabel("Selesai").fill(dateFromToday(endInDays));
    await expect(page.getByText(`× ${endInDays - startInDays} hari`)).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 15_000 });

test.describe("Siklus sewa (bayar saat ambil di toko)", () => {
  test("penyewa memesan, penjual menerima notifikasi pesanan baru, memproses sampai selesai, penyewa memberi ulasan", async ({
    browser,
    page,
    context,
    makeAccount,
    sellerWithProduct,
  }) => {
    const productName = uniqueName("Sony A6400");
    const { seller, productId } = await sellerWithProduct({
      nama_kamera: productName,
      harga_sewa_per_hari: 100_000,
      stok_sewa: 1,
    });
    const buyer = await makeAccount("renter");

    // 1. Penyewa (± 1 km dari toko) membuat pesanan sewa 2 hari
    await signIn(context, buyer.session);
    await shareBuyerLocation(context);
    await page.goto(`/product/${productId}`);
    await expect(page.getByText(/dalam jangkauan sewa/)).toBeVisible();

    await fillRentalDates(page, 3, 5);
    await page.getByLabel("Metode pembayaran").selectOption("bayar_di_tempat");
    await page.getByRole("button", { name: "Sewa Sekarang" }).click();

    await expect(page.getByText("Pesanan berhasil!")).toBeVisible();
    await expect(page.getByText(/sudah termasuk deposit/)).toBeVisible();

    // 2. Penjual memproses pesanan dari dashboard toko
    const sellerContext = await browser.newContext();
    await signIn(sellerContext, seller.session);
    const sellerPage = await sellerContext.newPage();
    sellerPage.on("dialog", (dialog) => dialog.accept()); // konfirmasi window.confirm

    // Notifikasi pesanan baru beserta totalnya (sewa 2 hari Rp 200.000 + deposit 30% Rp 60.000);
    // kliknya membuka Pesanan Masuk
    await sellerPage.goto("/store");
    await sellerPage.getByRole("button", { name: /^Notifikasi, \d+ belum dibaca/ }).click();
    await sellerPage
      .getByRole("link")
      .filter({ hasText: /Pesanan sewa baru · Rp\s?260\.000/ })
      .filter({ hasText: productName })
      .click();
    await expect(sellerPage).toHaveURL(/\/store\/orders$/);

    const order = sellerPage.getByRole("listitem").filter({ hasText: productName });
    await expect(order).toContainText(buyer.name);
    for (const step of [
      "Terima Pesanan",
      "Siap Diambil",
      "Barang Sudah Diterima",
      "Konfirmasi Pembayaran",
      "Barang Sudah Kembali, Selesai",
      "Kembalikan Deposit",
    ]) {
      const button = order.getByRole("button", { name: step, exact: true });
      await expect(button).toBeEnabled();
      await button.click();
      await expect(button).toHaveCount(0); // halaman di-refresh, tombol berikutnya muncul
    }

    // 3. Penyewa melihat pesanan selesai lalu memberi ulasan
    const rentalId = await latestRentalId(buyer.email);
    expect(rentalId).toBeTruthy();
    const comment = "Unit bersih, baterai awet, penjual ramah. Mantap!";
    await page.goto(`/orders/sewa/${rentalId}`);
    await page.getByRole("button", { name: "5 bintang" }).click();
    await page.getByPlaceholder(/Ceritakan pengalamanmu/).fill(comment);
    await page.getByRole("button", { name: "Kirim Ulasan" }).click();
    await expect(page.getByText(comment)).toBeVisible();

    // 4. Ulasan muncul di dashboard penjual
    await sellerPage.goto("/store/reviews");
    await expect(sellerPage.getByText(comment)).toBeVisible();
    await sellerContext.close();
  });

  test("pembeli di luar jangkauan sewa tidak bisa menyewa", async ({
    page,
    context,
    makeAccount,
    sellerWithProduct,
  }) => {
    const { productId } = await sellerWithProduct({
      nama_kamera: uniqueName("GoPro Hero 11"),
      harga_sewa_per_hari: 75_000,
      stok_sewa: 1,
    });
    const buyer = await makeAccount("far-renter");

    await signIn(context, buyer.session);
    // Jakarta, ± 120 km dari toko di Bandung (jangkauan 25 km)
    await shareBuyerLocation(context, { lat: -6.2, lng: 106.8167 });
    await page.goto(`/product/${productId}`);

    await expect(page.getByText(/di luar jangkauan\s+sewa/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Sewa Sekarang" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Tambah ke keranjang" })).toBeDisabled();
  });

  test("stok 1: tanggal yang sudah dipesan tidak bisa dipesan lagi", async ({
    browser,
    page,
    context,
    makeAccount,
    sellerWithProduct,
  }) => {
    const { productId } = await sellerWithProduct({
      nama_kamera: uniqueName("DJI Mini 3"),
      harga_sewa_per_hari: 250_000,
      stok_sewa: 1,
    });

    const book = async (target: typeof page) => {
      await target.goto(`/product/${productId}`);
      await fillRentalDates(target, 10, 12);
      await target.getByLabel("Metode pembayaran").selectOption("bayar_di_tempat");
      await target.getByRole("button", { name: "Sewa Sekarang" }).click();
    };

    const first = await makeAccount("renter-first");
    await signIn(context, first.session);
    await shareBuyerLocation(context);
    await book(page);
    await expect(page.getByText("Pesanan berhasil!")).toBeVisible();

    const secondContext = await browser.newContext();
    const second = await makeAccount("renter-second");
    await signIn(secondContext, second.session);
    await shareBuyerLocation(secondContext);
    const secondPage = await secondContext.newPage();
    await book(secondPage);
    await expect(secondPage.getByText("Pesanan berhasil!")).toHaveCount(0);
    await expect(secondPage.getByText(/already booked|sudah dipesan|tidak tersedia/i)).toBeVisible();
    await secondContext.close();
  });
});

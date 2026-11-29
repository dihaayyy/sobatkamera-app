import { findUserByEmail, uniqueEmail } from "../support/db";
import { E2E_PASSWORD } from "../support/env";
import { expect, formAlert, signIn, test } from "../support/fixtures";
import { injectOtp } from "../support/redis";

test.describe("Autentikasi", () => {
  test("pengguna baru bisa daftar, verifikasi OTP, lalu masuk", async ({ page }) => {
    const email = uniqueEmail("register");

    await page.goto("/register");
    await page.getByLabel("Nama").fill("E2E Pendaftar Baru");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByLabel("Konfirmasi password").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Daftar Sekarang" }).click();

    await expect(page).toHaveURL(/\/verify-otp\?email=/);
    await expect(page.getByRole("heading", { name: "Verifikasi email" })).toBeVisible();
    expect((await findUserByEmail(email))?.is_verified).toBe(false);

    // Kode asli dikirim ke email; test memakai kode yang ditanam di Redis
    const otp = await injectOtp(email);
    await page.getByLabel("Kode verifikasi").fill(otp); // auto-submit setelah 6 digit

    await expect(page.getByRole("heading", { name: "Verifikasi berhasil!" })).toBeVisible();
    await expect(page).toHaveURL(/\/login\?verified=true/);
    await expect(page.getByText("Email berhasil diverifikasi!")).toBeVisible();
    expect((await findUserByEmail(email))?.is_verified).toBe(true);

    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();

    await expect(page).toHaveURL("/");
    const cookies = await page.context().cookies();
    expect(cookies.find((cookie) => cookie.name === "auth_token")?.value).toBeTruthy();
  });

  test("konfirmasi password yang berbeda ditolak sebelum dikirim", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel("Nama").fill("E2E Salah Ketik");
    await page.getByLabel("Email").fill(uniqueEmail("mismatch"));
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByLabel("Konfirmasi password").fill(`${E2E_PASSWORD}x`);

    await expect(page.getByText("Password belum sama.")).toBeVisible();
    await page.getByRole("button", { name: "Daftar Sekarang" }).click();
    await expect(formAlert(page)).toContainText("Password tidak cocok");
    await expect(page).toHaveURL(/\/register/);
  });

  test("OTP salah menampilkan pesan error dan akun tetap belum terverifikasi", async ({ page }) => {
    const email = uniqueEmail("wrong-otp");
    await page.goto("/register");
    await page.getByLabel("Nama").fill("E2E OTP Salah");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
    await page.getByLabel("Konfirmasi password").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Daftar Sekarang" }).click();
    await expect(page).toHaveURL(/\/verify-otp/);

    await injectOtp(email);
    await page.getByLabel("Kode verifikasi").fill("000000");

    await expect(formAlert(page)).toBeVisible();
    await expect(page).toHaveURL(/\/verify-otp/);
    expect((await findUserByEmail(email))?.is_verified).toBe(false);
  });

  test("password salah ditolak dengan pesan error", async ({ page, makeAccount }) => {
    const account = await makeAccount("wrong-pass");

    await page.goto("/login");
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password", { exact: true }).fill("password-salah");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();

    await expect(formAlert(page)).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("halaman terlindungi mengarahkan tamu ke login, lalu kembali setelah masuk", async ({
    page,
    makeAccount,
  }) => {
    const account = await makeAccount("redirect");

    await page.goto("/orders");
    await expect(page).toHaveURL(/\/login\?redirect=%2Forders/);

    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password", { exact: true }).fill(account.password);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();

    await expect(page).toHaveURL(/\/orders$/);
  });

  test("pengguna biasa tidak bisa membuka halaman admin", async ({ page, context, makeAccount }) => {
    const account = await makeAccount("not-admin");
    await signIn(context, account.session);

    await page.goto("/admin/products");
    await expect(page).toHaveURL("/");
  });

  test("keluar menghapus sesi", async ({ page, context, makeAccount }) => {
    const account = await makeAccount("logout");
    await signIn(context, account.session);

    await page.goto("/settings");
    await expect(page).toHaveURL(/\/settings/);

    await page.getByRole("button", { name: new RegExp(`^Menu akun ${account.name}`) }).click();
    await page.getByRole("button", { name: "Keluar" }).click();

    await expect(page).toHaveURL(/\/login/);
    await page.goto("/orders");
    await expect(page).toHaveURL(/\/login\?redirect=/);
  });
});

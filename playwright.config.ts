import { defineConfig, devices } from "@playwright/test";
import { API_PORT, API_URL, BACKEND_DIR, WEB_PORT, WEB_URL } from "./e2e/support/env";

// E2E SobatKamera: frontend (Next.js) + backend (Express) dijalankan lokal
// di port terpisah (3100/5100), memakai database & Redis test dari backend/.env.test.
export default defineConfig({
  testDir: "./e2e/specs",
  globalSetup: "./e2e/global-setup.ts",
  globalTeardown: "./e2e/global-teardown.ts",
  // Satu worker: semua test berbagi satu database dan satu IP (rate limit)
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "e2e/report" }]],
  outputDir: "e2e/test-results",
  use: {
    baseURL: WEB_URL,
    locale: "id-ID",
    timezoneId: "Asia/Jakarta",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Video butuh ffmpeg yang kadang diblokir Windows (spawn UNKNOWN); nyalakan dengan E2E_VIDEO=1
    video: process.env.E2E_VIDEO === "1" ? "retain-on-failure" : "off",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      // .env.test dibaca setelah .env, jadi DATABASE_URL & REDIS_URL menunjuk ke database test
      command: "npx tsx --env-file=.env --env-file=.env.test server.ts",
      cwd: BACKEND_DIR,
      url: `http://localhost:${API_PORT}/`,
      reuseExistingServer: false,
      timeout: 60_000,
      stdout: process.env.E2E_VERBOSE ? "pipe" : "ignore",
      stderr: "pipe",
      env: {
        ...(process.env as Record<string, string>),
        PORT: String(API_PORT),
        NODE_ENV: "development",
        CORS_ORIGINS: WEB_URL,
        FRONTEND_URL: WEB_URL,
      },
    },
    {
      // Hentikan `npm run dev` dulu: Next.js hanya mengizinkan satu dev server per folder.
      // E2E_NEXT_FLAGS=--webpack kalau Turbopack bermasalah di Windows.
      command: `npx next dev --port ${WEB_PORT} ${process.env.E2E_NEXT_FLAGS ?? ""}`.trim(),
      url: WEB_URL,
      reuseExistingServer: false,
      timeout: 180_000,
      stdout: process.env.E2E_VERBOSE ? "pipe" : "ignore",
      stderr: "pipe",
      env: {
        ...(process.env as Record<string, string>),
        NEXT_PUBLIC_API_BASE_URL: API_URL,
      },
    },
  ],
});

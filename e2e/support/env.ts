// Konfigurasi E2E. Database & Redis test dibaca dari backend/.env.test
// (file itu tidak di-commit), jadi suite ini tidak menyimpan kredensial apa pun.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseEnv } from "node:util";

export const BACKEND_DIR = path.resolve(
  process.env.E2E_BACKEND_DIR ?? path.join(__dirname, "..", "..", "..", "backend-sobatkamera"),
);

export const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 3100);
export const API_PORT = Number(process.env.E2E_API_PORT ?? 5100);
export const WEB_URL = `http://localhost:${WEB_PORT}`;
export const API_URL = `http://localhost:${API_PORT}/api/v1`;

// Semua akun buatan test memakai domain ini, supaya mudah dibersihkan
export const E2E_EMAIL_DOMAIN = "e2e.sobatkamera.test";
export const E2E_PASSWORD = "Rahasia123!";

const readTestEnv = () => {
  const file = path.join(BACKEND_DIR, ".env.test");
  if (!existsSync(file)) {
    throw new Error(`E2E butuh ${file} (DATABASE_URL & REDIS_URL database test).`);
  }
  return parseEnv(readFileSync(file, "utf8")) as Record<string, string | undefined>;
};

const testEnv = readTestEnv();

export const DATABASE_URL = testEnv.DATABASE_URL ?? "";
export const REDIS_URL = testEnv.REDIS_URL ?? "";

// Pengaman: suite ini membuat & menghapus data. Hanya boleh menyentuh database
// yang namanya berakhiran _test dan Redis selain database nomor 0 (development).
const dbName = new URL(DATABASE_URL || "postgresql://x/none").pathname.slice(1);
if (!dbName.endsWith("_test")) {
  throw new Error(`Menolak jalan: DATABASE_URL menunjuk "${dbName}", bukan database *_test.`);
}
const redisDb = Number(new URL(REDIS_URL || "redis://x/0").pathname.slice(1) || 0);
if (!(redisDb > 0)) {
  throw new Error("Menolak jalan: REDIS_URL di .env.test harus memakai database Redis selain 0.");
}

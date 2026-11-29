import { createHash } from "node:crypto";
import { Redis } from "ioredis";
import { REDIS_URL } from "./env";

let client: Redis | null = null;
const redis = () => (client ??= new Redis(REDIS_URL, { maxRetriesPerRequest: 2 }));

export const closeRedis = async () => {
  await client?.quit().catch(() => client?.disconnect());
  client = null;
};

// Kode OTP asli dikirim lewat email dan hanya hash-nya yang disimpan di Redis.
// Test menimpa hash itu dengan kode yang diketahui, memakai format yang sama
// dengan backend (sha256 dari "email:otp"), tanpa mengubah kode produksi.
export const TEST_OTP = "246810";

export const injectOtp = async (email: string, purpose: "verify" | "reset" = "verify") => {
  const normalized = email.trim().toLowerCase();
  const prefix = purpose === "verify" ? "otp" : "otp:reset";
  const key = `${prefix}:code:${normalized}`;
  const hash = createHash("sha256").update(`${normalized}:${TEST_OTP}`).digest("hex");

  // Tunggu backend selesai membuat OTP-nya sendiri dulu, supaya tidak tertimpa balik
  for (let i = 0; i < 50 && !(await redis().exists(key)); i++) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await redis().hset(key, { hash, attempts: 0 });
  await redis().expire(key, 600);
  return TEST_OTP;
};

const deleteByPattern = async (pattern: string) => {
  let cursor = "0";
  do {
    const [next, keys] = await redis().scan(cursor, "MATCH", pattern, "COUNT", 500);
    cursor = next;
    if (keys.length) await redis().del(...keys);
  } while (cursor !== "0");
};

// Semua test datang dari IP yang sama, jadi penghitung rate limit direset per test
export const resetRateLimits = () => deleteByPattern("rl:*");

// Redis test (bukan database 0, lihat env.ts) dikosongkan sebelum suite:
// rate limit, OTP, cache katalog, dan antrean dari run sebelumnya.
export const flushTestRedis = () => redis().flushdb();

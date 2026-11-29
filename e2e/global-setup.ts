import { cleanupE2EData, closeDb } from "./support/db";
import { closeRedis, flushTestRedis } from "./support/redis";

// Mulai dari keadaan bersih: sisa data run sebelumnya (kalau run terhenti) dihapus
export default async function globalSetup() {
  const removed = await cleanupE2EData();
  if (removed) console.log(`[e2e] removed ${removed} leftover test account(s)`);
  await flushTestRedis();
  await Promise.all([closeDb(), closeRedis()]);
}

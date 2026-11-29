import { cleanupE2EData, closeDb } from "./support/db";

export default async function globalTeardown() {
  // E2E_KEEP_DATA=1 untuk memeriksa data hasil test di database setelah run
  if (process.env.E2E_KEEP_DATA !== "1") await cleanupE2EData();
  await closeDb();
}

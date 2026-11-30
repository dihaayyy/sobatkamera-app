import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { Pool } from "pg";
import { DATABASE_URL, E2E_EMAIL_DOMAIN, E2E_PASSWORD } from "./env";

let pool: Pool | null = null;
const db = () => (pool ??= new Pool({ connectionString: DATABASE_URL, max: 3 }));

export const closeDb = async () => {
  await pool?.end();
  pool = null;
};

export const uniqueEmail = (label: string) =>
  `${label}-${Date.now()}-${randomUUID().slice(0, 6)}@${E2E_EMAIL_DOMAIN}`;

let passwordHash: Promise<string> | null = null;

// Akun siap pakai (sudah terverifikasi). Dibuat langsung di database supaya
// tidak menghabiskan rate limit registrasi; alur registrasi asli diuji di auth.spec.
export const createUser = async (label: string, role: "USER" | "ADMIN" = "USER") => {
  passwordHash ??= bcrypt.hash(E2E_PASSWORD, 10);
  const email = uniqueEmail(label);
  const name = `E2E ${label}`;
  await db().query(
    `INSERT INTO "User" (user_id, name, email, password, role, is_verified, created_at)
     VALUES ($1, $2, $3, $4, $5::"Role", true, now())`,
    [`e2e_${randomUUID().replace(/-/g, "")}`, name, email, await passwordHash, role],
  );
  return { email, name, password: E2E_PASSWORD };
};

export const findUserByEmail = async (email: string) => {
  const { rows } = await db().query<{ user_id: string; is_verified: boolean }>(
    `SELECT user_id, is_verified FROM "User" WHERE email = $1`,
    [email],
  );
  return rows[0] ?? null;
};

export const latestRentalId = async (buyerEmail: string) => {
  const { rows } = await db().query<{ id: string }>(
    `SELECT r.rental_transaction_id AS id FROM "RentalTransaction" r
     JOIN "User" u ON u.user_id = r.user_id
     WHERE u.email = $1 ORDER BY r.created_at DESC LIMIT 1`,
    [buyerEmail],
  );
  return rows[0]?.id ?? null;
};

export const latestSaleId = async (buyerEmail: string) => {
  const { rows } = await db().query<{ id: string }>(
    `SELECT s.sale_transaction_id AS id FROM "SaleTransaction" s
     JOIN "User" u ON u.user_id = s.user_id
     WHERE u.email = $1 ORDER BY s.created_at DESC LIMIT 1`,
    [buyerEmail],
  );
  return rows[0]?.id ?? null;
};

// Hapus semua data milik akun E2E. Filter selalu berupa daftar id yang konkret
// (tidak pernah kosong/undefined), supaya tidak ada DELETE tanpa batas.
export const cleanupE2EData = async () => {
  const client = await db().connect();
  try {
    const { rows: users } = await client.query<{ user_id: string }>(
      `SELECT user_id FROM "User" WHERE email LIKE $1`,
      [`%@${E2E_EMAIL_DOMAIN}`],
    );
    const userIds = users.map((user) => user.user_id);
    if (userIds.length === 0) return 0;

    const { rows: products } = await client.query<{ product_id: string }>(
      `SELECT product_id FROM "Product" WHERE owner_id = ANY($1)`,
      [userIds],
    );
    const productIds = products.map((product) => product.product_id);

    await client.query("BEGIN");
    const byUserOrProduct = `user_id = ANY($1) OR product_id = ANY($2)`;
    for (const table of [
      "Notification",
      "Complaint",
      "Review",
      "RentalTransaction",
      "SaleTransaction",
      "CartItem",
      "WishlistItem",
    ]) {
      await client.query(`DELETE FROM "${table}" WHERE ${byUserOrProduct}`, [userIds, productIds]);
    }
    await client.query(
      `DELETE FROM "Conversation" WHERE buyer_id = ANY($1) OR seller_id = ANY($1)`,
      [userIds],
    );
    await client.query(`DELETE FROM "Payment" WHERE user_id = ANY($1)`, [userIds]);
    // Paket kurir (beserta event webhook-nya, cascade)
    await client.query(
      `DELETE FROM "Shipment" WHERE buyer_id = ANY($1) OR seller_id = ANY($1)`,
      [userIds],
    );
    await client.query(`DELETE FROM "Product" WHERE owner_id = ANY($1)`, [userIds]);
    await client.query(`DELETE FROM "User" WHERE user_id = ANY($1)`, [userIds]);
    await client.query("COMMIT");
    return userIds.length;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};

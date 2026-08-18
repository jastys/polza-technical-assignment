import { Pool } from "pg";
import { loadEnvFile } from "node:process";
import { Company } from "../lib/company";

export function getPool() {
  if (!process.env.DATABASE_URL) {
    try { loadEnvFile(".env"); } catch { /* the error below explains the required setup */ }
  }
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is required. Copy .env.example to .env.");
  return new Pool({ connectionString });
}

export async function upsertCompany(pool: Pool, company: Company) {
  await pool.query(
    `INSERT INTO companies (external_id, name, category, city, address, rating, reviews_count, site, phone)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (external_id) DO UPDATE SET
       name = EXCLUDED.name, category = EXCLUDED.category, city = EXCLUDED.city,
       address = EXCLUDED.address, rating = EXCLUDED.rating,
       reviews_count = EXCLUDED.reviews_count, site = EXCLUDED.site,
       phone = EXCLUDED.phone, updated_at = now()`,
    [company.id, company.name, company.category, company.city, company.address, company.rating,
      company.reviews_count, company.site, company.phone]
  );
}

export async function rejectRow(pool: Pool, sourceFile: string, rowNumber: number, reason: string, payload: unknown) {
  await pool.query(
    `INSERT INTO import_rejects (source_file, row_number, reason, payload)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (source_file, row_number) DO UPDATE SET
       reason = EXCLUDED.reason,
       payload = EXCLUDED.payload,
       rejected_at = now()`,
    [sourceFile, rowNumber, reason, JSON.stringify(payload)]
  );
}

import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { parseCompany } from "../lib/company";
import { getPool, rejectRow, upsertCompany } from "./load";

const dataDir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");

async function main() {
  const filePath = path.join(dataDir, "review.csv");
  const rows = parse(await readFile(filePath, "utf8"), { columns: true, skip_empty_lines: false, trim: true }) as Record<string, unknown>[];
  const pool = getPool();
  const knownCitiesResult = await pool.query<{ city: string }>("SELECT DISTINCT city FROM companies");
  const knownCities = new Set(knownCitiesResult.rows.map(({ city }) => city));
  if (knownCities.size === 0) throw new Error("Import the JSON dump before review.csv so city values can be verified.");
  const seen = new Set<string>();
  let imported = 0, duplicates = 0, rejected = 0;
  for (const [index, raw] of rows.entries()) {
    const result = parseCompany(raw);
    if (!result.company) {
      rejected++; await rejectRow(pool, "review.csv", index + 2, result.reason!, raw); continue;
    }
    if (!knownCities.has(result.company.city)) {
      rejected++; await rejectRow(pool, "review.csv", index + 2, `unknown city: ${result.company.city}`, raw); continue;
    }
    if (seen.has(result.company.id)) { duplicates++; continue; }
    seen.add(result.company.id);
    await upsertCompany(pool, result.company); imported++;
  }
  console.log({ rows: rows.length, imported, duplicatesSkipped: duplicates, rejected });
  await pool.end();
}

main().catch((error) => { console.error(error); process.exitCode = 1; });

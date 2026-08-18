import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseCompany } from "../lib/company";
import { getPool, rejectRow, upsertCompany } from "./load";

type Page = { items: Record<string, unknown>[] };
const dataDir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");

async function main() {
  const pool = getPool();
  const files = (await readdir(dataDir)).filter((file) => /^page_\d+\.json$/.test(file)).sort();
  if (files.length === 0) throw new Error(`No page_*.json files found in ${dataDir}`);

  const seen = new Set<string>();
  let inserted = 0, duplicates = 0, rejected = 0;
  for (const file of files) {
    const page = JSON.parse(await readFile(path.join(dataDir, file), "utf8")) as Page;
    if (!Array.isArray(page.items)) throw new Error(`${file} does not have an items array`);
    for (const [index, raw] of page.items.entries()) {
      const result = parseCompany(raw);
      if (!result.company) {
        rejected++; await rejectRow(pool, file, index + 1, result.reason!, raw); continue;
      }
      if (seen.has(result.company.id)) { duplicates++; continue; }
      seen.add(result.company.id);
      await upsertCompany(pool, result.company); inserted++;
    }
  }
  console.log({ files: files.length, imported: inserted, duplicatesSkipped: duplicates, rejected });
  await pool.end();
}

main().catch((error) => { console.error(error); process.exitCode = 1; });

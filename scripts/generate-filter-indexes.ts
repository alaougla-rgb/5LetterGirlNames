import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getProgrammaticFilterIndexes } from "../src/lib/getNames";

async function main() {
  const root = process.cwd();
  const outDir = path.join(root, "data", "generated");
  const outFile = path.join(outDir, "filter-indexes.json");

  const payload = {
    generatedAt: new Date().toISOString(),
    ...getProgrammaticFilterIndexes()
  };

  await mkdir(outDir, { recursive: true });
  await writeFile(outFile, JSON.stringify(payload, null, 2), "utf8");

  console.log(`Generated programmatic filter index: ${outFile}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

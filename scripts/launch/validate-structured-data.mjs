import path from "node:path";
import { readdir, readFile, writeFile } from "node:fs/promises";

async function listFilesRecursive(dirPath) {
  const entries = await readdir(dirPath, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        return listFilesRecursive(fullPath);
      }

      return [fullPath];
    })
  );

  return nested.flat();
}

async function main() {
  const root = process.cwd();
  const appDir = path.join(root, "src", "app");
  const seoDir = path.join(root, "src", "seo");

  const appFiles = (await listFilesRecursive(appDir)).filter((file) => file.endsWith("page.tsx"));
  const seoFiles = (await listFilesRecursive(seoDir)).filter((file) => file.endsWith(".ts") || file.endsWith(".tsx"));
  const files = [...appFiles, ...seoFiles];

  const requiredMarkers = [
    "buildOrganizationSchema",
    "buildWebSiteSchema",
    "buildCollectionSchema",
    "buildItemListSchema",
    "buildBreadcrumbSchema",
    "buildFaqSchema",
    "SearchAction"
  ];

  const chunks = await Promise.all(files.map((file) => readFile(file, "utf8")));
  const content = chunks.join("\n");

  const report = requiredMarkers.map((marker) => ({
    marker,
    present: content.includes(marker)
  }));

  const missing = report.filter((item) => !item.present).map((item) => item.marker);

  await writeFile(
    path.join(root, "reports", "structured-data-audit.json"),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        totalScannedFiles: files.length,
        report,
        missing
      },
      null,
      2
    ),
    "utf8"
  );

  if (missing.length) {
    console.log(`Structured data audit warnings: missing markers ${missing.join(", ")}`);
    process.exitCode = 1;
    return;
  }

  console.log("Structured data audit passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

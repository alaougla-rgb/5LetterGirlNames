import path from "node:path";
import { fileExists, readUtf8, writeJson } from "./_shared";

async function main() {
  const root = process.cwd();

  const expectedFiles = [
    path.join(root, "src", "app", "sitemap-index.xml", "route.ts"),
    path.join(root, "src", "app", "sitemap-pages.xml", "route.ts"),
    path.join(root, "src", "app", "sitemap-names.xml", "route.ts"),
    path.join(root, "src", "app", "sitemap-names", "[page].xml", "route.ts"),
    path.join(root, "src", "app", "sitemap-letters.xml", "route.ts"),
    path.join(root, "src", "app", "sitemap-origins.xml", "route.ts"),
    path.join(root, "src", "app", "sitemap-categories.xml", "route.ts")
  ];

  const exists = await Promise.all(expectedFiles.map((filePath) => fileExists(filePath)));
  const missingFiles = expectedFiles.filter((_, index) => !exists[index]);

  const indexRoutePath = path.join(root, "src", "app", "sitemap-index.xml", "route.ts");
  const indexContent = await readUtf8(indexRoutePath);

  const includesPages = indexContent.includes("sitemap-pages.xml");
  const includesNames = indexContent.includes("sitemap-names.xml");
  const includesLetters = indexContent.includes("sitemap-letters.xml");
  const includesOrigins = indexContent.includes("sitemap-origins.xml");
  const includesCategories = indexContent.includes("sitemap-categories.xml");

  const lettersRoutePath = path.join(root, "src", "app", "sitemap-letters.xml", "route.ts");
  const lettersContent = await readUtf8(lettersRoutePath);
  const usesRenamedLetterUrls =
    lettersContent.includes("letterPageHref") || lettersContent.includes("girl-names-starting-with-");

  const payload = {
    generatedAt: new Date().toISOString(),
    missingFiles,
    includesPages,
    includesNames,
    includesLetters,
    includesOrigins,
    includesCategories,
    usesRenamedLetterUrls
  };

  await writeJson(path.join(root, "reports", "sitemap-audit.json"), payload);

  if (
    missingFiles.length ||
    !includesPages ||
    !includesNames ||
    !includesLetters ||
    !includesOrigins ||
    !includesCategories ||
    !usesRenamedLetterUrls
  ) {
    console.log("Sitemap audit has failures. Check reports/sitemap-audit.json.");
    process.exitCode = 1;
    return;
  }

  console.log("Sitemap audit passed.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

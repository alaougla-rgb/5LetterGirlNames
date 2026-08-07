import path from "node:path";
import { readFileSync } from "node:fs";
import { listFilesRecursive, normalizeUrlPath, routePatternToRegex, toPosix, writeJson } from "./_shared";

async function main() {
  const root = process.cwd();
  const appDir = path.join(root, "src", "app");
  const files = await listFilesRecursive(appDir);
  const pageFiles = files.filter((f) => f.endsWith("page.tsx"));

  const routePatterns = pageFiles.map((file) => {
    const relative = toPosix(path.relative(appDir, file));
    const routePart = relative.replace(/^page\.tsx$|\/page\.tsx$/g, "");
    return normalizeUrlPath(routePart ? `/${routePart}` : "/");
  });

  const regexPatterns = routePatterns.map(routePatternToRegex);
  const unresolved: Array<{ file: string; href: string }> = [];

  for (const file of pageFiles) {
    const content = readFileSync(file, "utf8");
    const hrefMatches = [...content.matchAll(/href=\"([^\"]+)\"/g)].map((m) => m[1]);

    for (const href of hrefMatches) {
      if (!href.startsWith("/")) {
        continue;
      }

      const normalized = normalizeUrlPath(href);
      const known = regexPatterns.some((regex) => regex.test(normalized));

      if (!known) {
        unresolved.push({
          file: toPosix(path.relative(root, file)),
          href
        });
      }
    }
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    totalRoutes: routePatterns.length,
    unresolvedCount: unresolved.length,
    unresolved
  };

  await writeJson(path.join(root, "reports", "internal-links-audit.json"), payload);

  if (unresolved.length > 0) {
    console.log(`Internal link audit warnings: ${unresolved.length} unresolved static href values.`);
    process.exitCode = 1;
    return;
  }

  console.log("Internal link audit passed.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

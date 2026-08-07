import path from "node:path";
import { existsSync, readFileSync } from "node:fs";
import {
  type CheckResult,
  fileExists,
  listFilesRecursive,
  normalizeUrlPath,
  readUtf8,
  routePatternToRegex,
  summarize,
  toPosix,
  writeJson,
  writeText
} from "./_shared";

type GirlNameRecord = {
  id: number;
  name: string;
  slug: string;
  origin: string;
  meaning: string;
  firstLetter: string;
  relatedNames: string[];
  seoTitle: string;
  seoDescription: string;
};

async function main() {
  const root = process.cwd();
  const srcAppPath = path.join(root, "src", "app");
  const reportDir = path.join(root, "reports");

  const [allAppFiles, dataRaw, nextConfig, layoutFile, robotsFile, sitemapIndexFile] = await Promise.all([
    listFilesRecursive(srcAppPath),
    readUtf8(path.join(root, "data", "girl-names.json")),
    readUtf8(path.join(root, "next.config.ts")),
    readUtf8(path.join(srcAppPath, "layout.tsx")),
    readUtf8(path.join(srcAppPath, "robots.ts")),
    readUtf8(path.join(srcAppPath, "sitemap-index.xml", "route.ts"))
  ]);

  const names = JSON.parse(dataRaw) as GirlNameRecord[];
  const checks: CheckResult[] = [];

  const pageFiles = allAppFiles.filter((f) => f.endsWith("page.tsx"));
  const routeFiles = allAppFiles.filter((f) => f.endsWith("route.ts"));

  checks.push(checkMetadataCoverage(pageFiles, root));
  checks.push(checkCanonicalSupport(layoutFile, root));
  checks.push(checkStructuredDataCoverage(pageFiles, root));
  checks.push(checkRobots(robotsFile, root));
  checks.push(checkSitemapIndex(sitemapIndexFile, root));
  checks.push(checkSitemapFiles(routeFiles, root));
  checks.push(checkOpenGraphTwitter(layoutFile, root));
  checks.push(checkImageAndAlt(pageFiles, root));
  checks.push(checkBreadcrumbCoverage(pageFiles, root));
  checks.push(checkAccessibility(pageFiles, root));
  checks.push(checkMobileCompatibility(pageFiles, root));
  checks.push(checkCoreWebVitalsFiles(allAppFiles, root));
  checks.push(checkSecurityHeaders(nextConfig, root));
  checks.push(checkVerificationMeta(layoutFile, root));
  checks.push(await checkErrorPages(root));
  checks.push(checkDuplicateSlugs(names, root));
  checks.push(checkSeoFields(names, root));
  checks.push(checkUrlNormalizationSupport(root));

  const routePatterns = buildRoutePatterns(pageFiles, srcAppPath);
  checks.push(checkInternalLinkHealth(pageFiles, routePatterns, root));
  checks.push(checkOrphanRisk(routePatterns, names, root));

  const summary = summarize(checks);
  const status = summary.fail > 0 ? "fail" : summary.warn > 0 ? "warn" : "pass";

  const payload = {
    generatedAt: new Date().toISOString(),
    status,
    summary,
    checks
  };

  await writeJson(path.join(reportDir, "launch-audit.json"), payload);
  await writeText(path.join(reportDir, "launch-checklist.md"), buildMarkdownChecklist(payload));

  console.log(`Launch audit finished: ${summary.pass} pass, ${summary.warn} warn, ${summary.fail} fail`);
}

function checkMetadataCoverage(pageFiles: string[], _root: string): CheckResult {
  let missing = 0;

  for (const file of pageFiles) {
    const content = readFileSync(file, "utf8");
    const hasMetadata =
      content.includes("export const metadata") ||
      content.includes("generateMetadata") ||
      content.includes("buildMetadata(");

    if (!hasMetadata) {
      missing += 1;
    }
  }

  if (missing > 0) {
    return {
      id: "metadata-coverage",
      title: "Metadata Coverage",
      severity: "fail",
      details: `${missing} page files appear to be missing metadata generation.`
    };
  }

  return {
    id: "metadata-coverage",
    title: "Metadata Coverage",
    severity: "pass",
    details: `All ${pageFiles.length} page files include metadata strategy.`
  };
}

function checkCanonicalSupport(layoutContent: string, _root: string): CheckResult {
  const hasCanonical = layoutContent.includes("alternates") && layoutContent.includes("canonical");

  return {
    id: "canonical-support",
    title: "Canonical URL Support",
    severity: hasCanonical ? "pass" : "fail",
    details: hasCanonical
      ? "Root metadata includes canonical support through Metadata API."
      : "Canonical support is missing from root metadata."
  };
}

function checkStructuredDataCoverage(pageFiles: string[], _root: string): CheckResult {
  let structuredCount = 0;

  for (const file of pageFiles) {
    const content = readFileSync(file, "utf8");
    if (content.includes("JsonLd") || content.includes("LandingPage")) {
      structuredCount += 1;
    }
  }

  if (structuredCount === 0) {
    return {
      id: "structured-data",
      title: "Structured Data Coverage",
      severity: "fail",
      details: "No page files were detected with structured data components."
    };
  }

  if (structuredCount < Math.ceil(pageFiles.length * 0.6)) {
    return {
      id: "structured-data",
      title: "Structured Data Coverage",
      severity: "warn",
      details: `Structured data found in ${structuredCount}/${pageFiles.length} pages. Consider wider coverage.`
    };
  }

  return {
    id: "structured-data",
    title: "Structured Data Coverage",
    severity: "pass",
    details: `Structured data patterns found in ${structuredCount}/${pageFiles.length} pages.`
  };
}

function checkRobots(robotsContent: string, _root: string): CheckResult {
  const hasAllow = robotsContent.includes("allow: \"/\"");
  const hasSitemap = robotsContent.includes("sitemap-index.xml");

  if (hasAllow && hasSitemap) {
    return {
      id: "robots",
      title: "Robots Configuration",
      severity: "pass",
      details: "Robots allows indexing and references sitemap index."
    };
  }

  return {
    id: "robots",
    title: "Robots Configuration",
    severity: "fail",
    details: "Robots file is missing allow rule or sitemap index reference."
  };
}

function checkSitemapIndex(sitemapIndexContent: string, _root: string): CheckResult {
  const required = [
    "sitemap-names.xml",
    "sitemap-letters.xml",
    "sitemap-origins.xml",
    "sitemap-categories.xml"
  ];

  const missing = required.filter((item) => !sitemapIndexContent.includes(item));

  if (missing.length > 0) {
    return {
      id: "sitemap-index",
      title: "Sitemap Index",
      severity: "fail",
      details: `Missing entries in sitemap index: ${missing.join(", ")}`
    };
  }

  return {
    id: "sitemap-index",
    title: "Sitemap Index",
    severity: "pass",
    details: "Sitemap index includes required segmented sitemap references."
  };
}

function checkSitemapFiles(routeFiles: string[], _root: string): CheckResult {
  const normalized = routeFiles.map((file) => toPosix(file));

  const required = [
    "/src/app/sitemap-index.xml/route.ts",
    "/src/app/sitemap-names.xml/route.ts",
    "/src/app/sitemap-letters.xml/route.ts",
    "/src/app/sitemap-origins.xml/route.ts",
    "/src/app/sitemap-categories.xml/route.ts",
    "/src/app/sitemap-combinations.xml/route.ts",
    "/src/app/sitemap-names/[page].xml/route.ts"
  ];

  const missing = required.filter((item) => !normalized.some((entry) => entry.endsWith(item)));

  if (missing.length > 0) {
    return {
      id: "sitemap-files",
      title: "Sitemap Route Files",
      severity: "fail",
      details: `Missing sitemap files: ${missing.join(", ")}`
    };
  }

  return {
    id: "sitemap-files",
    title: "Sitemap Route Files",
    severity: "pass",
    details: "All required sitemap files, including split names sitemap route, are present."
  };
}

function checkOpenGraphTwitter(layoutContent: string, _root: string): CheckResult {
  const hasOg = layoutContent.includes("openGraph");
  const hasTwitter = layoutContent.includes("twitter");

  return {
    id: "social-metadata",
    title: "Open Graph and Twitter",
    severity: hasOg && hasTwitter ? "pass" : "fail",
    details:
      hasOg && hasTwitter
        ? "Open Graph and Twitter metadata are configured in root metadata."
        : "Open Graph and/or Twitter metadata is missing."
  };
}

function checkImageAndAlt(pageFiles: string[], root: string): CheckResult {
  const imageWithoutAlt: string[] = [];

  for (const file of pageFiles) {
    const content = readFileSync(file, "utf8");
    const imageUsages = [...content.matchAll(/<Image[\s\S]*?>/g)];

    for (const usage of imageUsages) {
      const snippet = usage[0];
      if (!/\salt=/.test(snippet)) {
        imageWithoutAlt.push(toPosix(path.relative(root, file)));
      }
    }
  }

  if (imageWithoutAlt.length > 0) {
    return {
      id: "image-alt",
      title: "Images and Alt Text",
      severity: "fail",
      details: `Found Image components without alt text in: ${[...new Set(imageWithoutAlt)].join(", ")}`
    };
  }

  return {
    id: "image-alt",
    title: "Images and Alt Text",
    severity: "pass",
    details: "All detected Next Image components include alt attributes."
  };
}

function checkAccessibility(pageFiles: string[], root: string): CheckResult {
  let h1Missing = 0;

  for (const file of pageFiles) {
    const content = readFileSync(file, "utf8");
    const hasDirectH1 = content.includes("<h1");
    const hasLandingComponent = /<LandingPage\b/.test(content);

    if (!hasDirectH1 && !hasLandingComponent) {
      h1Missing += 1;
    }
  }

  if (h1Missing > 0) {
    return {
      id: "accessibility-h1",
      title: "Accessibility H1 Coverage",
      severity: "warn",
      details: `${h1Missing} page files were detected without an explicit h1.`
    };
  }

  return {
    id: "accessibility-h1",
    title: "Accessibility H1 Coverage",
    severity: "pass",
    details: "All page files include at least one h1."
  };
}

function checkBreadcrumbCoverage(pageFiles: string[], _root: string): CheckResult {
  let withBreadcrumbs = 0;

  for (const file of pageFiles) {
    const content = readFileSync(file, "utf8");
    if (
      content.includes("Breadcrumbs") ||
      content.includes("buildBreadcrumbSchema") ||
      content.includes("LandingPage")
    ) {
      withBreadcrumbs += 1;
    }
  }

  const ratio = withBreadcrumbs / Math.max(1, pageFiles.length);

  if (ratio < 0.7) {
    return {
      id: "breadcrumbs",
      title: "Breadcrumb Coverage",
      severity: "warn",
      details: `Breadcrumb signals detected in ${withBreadcrumbs}/${pageFiles.length} pages.`
    };
  }

  return {
    id: "breadcrumbs",
    title: "Breadcrumb Coverage",
    severity: "pass",
    details: `Breadcrumb signals detected in ${withBreadcrumbs}/${pageFiles.length} pages.`
  };
}

function checkMobileCompatibility(pageFiles: string[], _root: string): CheckResult {
  const imageBlocks = pageFiles
    .map((file) => ({ file, content: readFileSync(file, "utf8") }))
    .flatMap((entry) =>
      [...entry.content.matchAll(/<Image[\s\S]*?>/g)].map((match) => ({
        file: entry.file,
        snippet: match[0]
      }))
    );

  const missingSizes = imageBlocks.filter((block) => !/\ssizes=/.test(block.snippet));

  if (missingSizes.length > 0) {
    return {
      id: "mobile-images",
      title: "Mobile Image Responsiveness",
      severity: "warn",
      details: `${missingSizes.length} Image blocks are missing sizes attributes.`
    };
  }

  return {
    id: "mobile-images",
    title: "Mobile Image Responsiveness",
    severity: "pass",
    details: "All detected Image components include responsive sizes attributes."
  };
}

function checkCoreWebVitalsFiles(allFiles: string[], root: string): CheckResult {
  const normalized = allFiles.map((f) => toPosix(f));
  const hasAppRoutes = normalized.some((f) => f.endsWith("/page.tsx"));
  const hasMiddleware = existsSync(path.join(root, "middleware.ts"));
  const hasSw = existsSync(path.join(root, "public", "sw.js"));

  const severity = hasMiddleware && hasSw && hasAppRoutes ? "pass" : "warn";

  return {
    id: "cwv-primitives",
    title: "Core Web Vitals Primitives",
    severity,
    details:
      severity === "pass"
        ? "Detected URL normalization middleware and service worker setup for production behavior."
        : "Missing one or more CWV support primitives (middleware/service worker)."
  };
}

function checkSecurityHeaders(nextConfigContent: string, root: string): CheckResult {
  const requiredHeaders = [
    "Content-Security-Policy",
    "X-Frame-Options",
    "X-Content-Type-Options",
    "Referrer-Policy",
    "Permissions-Policy"
  ];

  const missing = requiredHeaders.filter((header) => !nextConfigContent.includes(header));

  if (missing.length > 0) {
    return {
      id: "security-headers",
      title: "Security Headers",
      severity: "fail",
      details: `Missing security headers: ${missing.join(", ")}`
    };
  }

  return {
    id: "security-headers",
    title: "Security Headers",
    severity: "pass",
    details: "All required security headers are configured in Next config."
  };
}

function checkVerificationMeta(layoutContent: string, root: string): CheckResult {
  const hasGoogle = layoutContent.includes("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION");
  const hasBing = layoutContent.includes("NEXT_PUBLIC_BING_SITE_VERIFICATION");

  return {
    id: "search-console-verification",
    title: "Search Console Verification Support",
    severity: hasGoogle && hasBing ? "pass" : "warn",
    details:
      hasGoogle && hasBing
        ? "Google and Bing verification token support detected in metadata."
        : "One or more verification token hooks are missing."
  };
}

async function checkErrorPages(root: string): Promise<CheckResult> {
  const required = [
    path.join(root, "src", "app", "not-found.tsx"),
    path.join(root, "src", "app", "error.tsx"),
    path.join(root, "src", "app", "global-error.tsx"),
    path.join(root, "src", "app", "offline", "page.tsx")
  ];

  const checks = await Promise.all(required.map((filePath) => fileExists(filePath)));
  const missing = required.filter((_, index) => !checks[index]).map((filePath) => toPosix(path.relative(root, filePath)));

  if (missing.length > 0) {
    return {
      id: "error-pages",
      title: "Error and Offline Pages",
      severity: "fail",
      details: `Missing required error/offline pages: ${missing.join(", ")}`
    };
  }

  return {
    id: "error-pages",
    title: "Error and Offline Pages",
    severity: "pass",
    details: "404, 500/global error, and offline pages are present."
  };
}

function checkDuplicateSlugs(names: GirlNameRecord[], root: string): CheckResult {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const name of names) {
    const slug = name.slug.toLowerCase();
    if (seen.has(slug)) {
      duplicates.add(slug);
    }
    seen.add(slug);
  }

  if (duplicates.size > 0) {
    return {
      id: "duplicate-urls",
      title: "Duplicate URL Check",
      severity: "fail",
      details: `Duplicate slugs found: ${[...duplicates].join(", ")}`
    };
  }

  return {
    id: "duplicate-urls",
    title: "Duplicate URL Check",
    severity: "pass",
    details: "No duplicate slugs detected in dataset."
  };
}

function checkSeoFields(names: GirlNameRecord[], _root: string): CheckResult {
  const missing = names.filter((name) => !name.seoTitle || !name.seoDescription || !name.name || !name.slug);

  if (missing.length > 0) {
    return {
      id: "seo-fields",
      title: "SEO Dataset Field Validation",
      severity: "fail",
      details: `${missing.length} dataset rows are missing seoTitle/seoDescription/name/slug.`
    };
  }

  return {
    id: "seo-fields",
    title: "SEO Dataset Field Validation",
    severity: "pass",
    details: "All dataset rows include core SEO fields."
  };
}

function checkUrlNormalizationSupport(root: string): CheckResult {
  const middlewarePath = path.join(root, "middleware.ts");
  const content = readFileSync(middlewarePath, "utf8");

  const hasLowerCase = content.includes("toLowerCase");
  const hasSlash = content.includes("endsWith(\"/\")");

  return {
    id: "url-normalization",
    title: "URL Normalization",
    severity: hasLowerCase && hasSlash ? "pass" : "warn",
    details:
      hasLowerCase && hasSlash
        ? "Middleware includes lowercase and trailing-slash normalization logic."
        : "Middleware does not fully enforce lowercase and trailing-slash normalization."
  };
}

function buildRoutePatterns(pageFiles: string[], appDir: string): string[] {
  const patterns: string[] = [];

  for (const file of pageFiles) {
    const relative = toPosix(path.relative(appDir, file));
    if (!relative.endsWith("page.tsx")) {
      continue;
    }

    const routePart = relative.replace(/^page\.tsx$|\/page\.tsx$/g, "");
    const route = routePart === "" ? "/" : `/${routePart}`;
    patterns.push(normalizeUrlPath(route));
  }

  return [...new Set(patterns)];
}

function checkInternalLinkHealth(pageFiles: string[], routePatterns: string[], _root: string): CheckResult {
  const regexPatterns = routePatterns.map(routePatternToRegex);
  const unknownTargets = new Set<string>();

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
        unknownTargets.add(href);
      }
    }
  }

  if (unknownTargets.size > 0) {
    return {
      id: "internal-links",
      title: "Internal Link Validation",
      severity: "warn",
      details: `Static links without matching route patterns: ${[...unknownTargets].join(", ")}`
    };
  }

  return {
    id: "internal-links",
    title: "Internal Link Validation",
    severity: "pass",
    details: "All statically declared href links map to known routes."
  };
}

function checkOrphanRisk(routePatterns: string[], _names: GirlNameRecord[], _root: string): CheckResult {
  const mustExist = [
    "/",
    "/name",
    "/search",
    "/popular"
  ];

  const missing = mustExist.filter((route) => !routePatterns.includes(route));
  const hasNameRoutes = routePatterns.includes("/name/[slug]");

  if (missing.length > 0 || !hasNameRoutes) {
    return {
      id: "orphan-risk",
      title: "Orphan Page Risk",
      severity: "warn",
      details: `Critical route(s) missing from route map: ${missing.join(", ") || "none"}. Dynamic name route present: ${hasNameRoutes}.`
    };
  }

  return {
    id: "orphan-risk",
    title: "Orphan Page Risk",
    severity: "pass",
    details: "Critical discovery routes and dynamic name pattern are present."
  };
}

function buildMarkdownChecklist(payload: {
  generatedAt: string;
  status: string;
  summary: { total: number; pass: number; warn: number; fail: number };
  checks: CheckResult[];
}) {
  const lines = [
    "# Production Launch Checklist",
    "",
    `Generated: ${payload.generatedAt}`,
    `Status: ${payload.status.toUpperCase()}`,
    `Summary: ${payload.summary.pass} pass / ${payload.summary.warn} warn / ${payload.summary.fail} fail`,
    "",
    "## Automated Checks"
  ];

  for (const check of payload.checks) {
    const box = check.severity === "pass" ? "[x]" : "[ ]";
    lines.push(`- ${box} ${check.title} (${check.severity.toUpperCase()})`);
    lines.push(`  - ${check.details}`);
  }

  lines.push("");
  lines.push("## Manual Launch Tasks");
  lines.push("- [ ] Run npm run build and confirm no errors");
  lines.push("- [ ] Run npm run lint and npm run typecheck");
  lines.push("- [ ] Submit sitemap index to Google Search Console");
  lines.push("- [ ] Submit sitemap index to Bing Webmaster Tools");
  lines.push("- [ ] Run Lighthouse on home and key landing pages");
  lines.push("- [ ] Validate rich results in Google Rich Results Test");

  return `${lines.join("\n")}\n`;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

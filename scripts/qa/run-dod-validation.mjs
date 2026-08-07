import { readFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import {
  extractCanonical,
  extractImages,
  extractInternalLinks,
  extractMainTextHashInput,
  extractMetaContent,
  extractMetaProperty,
  extractTitle,
  hasFaqSchema,
  hasJsonLd,
  includesViewportMeta,
  countTag
} from "./lib/html-utils.mjs";
import { runCommand, runCommandCapture, waitForHttp } from "./lib/process-utils.mjs";
import { createIssue, summarizeIssues, writeQaReports } from "./lib/report-utils.mjs";

const SERVER_PORT = Number(process.env.QA_PORT ?? "4173");
const SERVER_URL = `http://127.0.0.1:${SERVER_PORT}`;
const NPM_COMMAND = process.platform === "win32" ? "npm.cmd" : "npm";

async function main() {
  const root = process.cwd();
  const issues = [];

  const ciEnv = { CI: "1", NEXT_TELEMETRY_DISABLED: "1" };

  try {
    await runCommand("npm", ["run", "build"], { cwd: root, env: ciEnv, stdio: "inherit" });
  } catch {
    issues.push(createIssue("build", "fail", "global", "npm run build failed."));
  }

  let routeManifest = { routeCount: 0, routes: [] };
  try {
    routeManifest = await loadRouteManifest(root);
  } catch {
    issues.push(createIssue("build", "fail", "global", "Route manifest missing or invalid after build phase."));
  }

  const routes = routeManifest.routes;

  try {
    await runCommand("npm", ["run", "lint"], { cwd: root, env: ciEnv, stdio: "inherit" });
  } catch {
    issues.push(createIssue("technical", "fail", "global", "ESLint validation failed."));
  }

  try {
    await runCommand("npm", ["run", "typecheck"], { cwd: root, env: ciEnv, stdio: "inherit" });
  } catch {
    issues.push(createIssue("technical", "fail", "global", "TypeScript validation failed."));
  }

  try {
    const circularCheck = await runCommandCapture("npx", ["madge", "--circular", "src"], { cwd: root, env: ciEnv });
    if (circularCheck.code !== 0 || /Found [1-9]/.test(circularCheck.stdout)) {
      issues.push(createIssue("technical", "fail", "global", "Circular dependency check failed."));
    }
  } catch {
    issues.push(createIssue("technical", "fail", "global", "Circular dependency check failed."));
  }

  const server = spawn(NPM_COMMAND, ["run", "start", "--", "-p", String(SERVER_PORT)], {
    cwd: root,
    shell: process.platform === "win32",
    windowsHide: true,
    env: process.env,
    stdio: "inherit"
  });

  try {
    await waitForHttp(`${SERVER_URL}/api/health`, 90000);
    await validateIndexingEndpoints(issues);

    const seenTitles = new Map();
    const seenDescriptions = new Map();
    const seenContentHashes = new Map();
    const linkGraph = new Map();
    const canonicals = new Map();

    for (const route of routes) {
      const url = `${SERVER_URL}${route}`;
      const response = await fetch(url, { redirect: "manual" });

      if (response.status !== 200) {
        issues.push(createIssue("page", "fail", route, `Expected status 200, got ${response.status}`));
        continue;
      }

      const html = await response.text();
      const title = extractTitle(html);
      const description = extractMetaContent(html, "description");
      const canonical = extractCanonical(html);
      const ogTitle = extractMetaProperty(html, "og:title");
      const twitterTitle = extractMetaContent(html, "twitter:title");
      const h1Count = countTag(html, "h1");
      const internalLinks = extractInternalLinks(html);
      const images = extractImages(html);
      const contentHash = createHash("sha1").update(extractMainTextHashInput(html)).digest("hex");

      if (!title) {
        issues.push(createIssue("seo", "fail", route, "Missing title tag."));
      } else {
        if (seenTitles.has(title)) {
          issues.push(createIssue("seo", "fail", route, `Duplicate title also used on ${seenTitles.get(title)}.`));
        }
        seenTitles.set(title, route);
      }

      if (!description) {
        issues.push(createIssue("seo", "fail", route, "Missing meta description."));
      } else {
        if (seenDescriptions.has(description)) {
          issues.push(
            createIssue("seo", "fail", route, `Duplicate meta description also used on ${seenDescriptions.get(description)}.`)
          );
        }
        seenDescriptions.set(description, route);
      }

      if (!canonical) {
        issues.push(createIssue("seo", "fail", route, "Missing canonical URL."));
      } else {
        const canonicalUrl = new URL(canonical, SERVER_URL);
        const canonicalPath = canonicalUrl.pathname;
        if (canonicalUrl.host !== `127.0.0.1:${SERVER_PORT}` && !canonical.includes("5lettergirlnames.com")) {
          issues.push(createIssue("seo", "warn", route, `Canonical points outside expected domain: ${canonical}`));
        }

        if (canonicalPath !== route) {
          issues.push(createIssue("seo", "warn", route, `Canonical path mismatch: ${canonicalPath}`));
        }

        if (canonicals.has(canonical)) {
          issues.push(createIssue("seo", "warn", route, `Duplicate canonical also used on ${canonicals.get(canonical)}.`));
        }
        canonicals.set(canonical, route);
      }

      if (!ogTitle) {
        issues.push(createIssue("seo", "fail", route, "Missing Open Graph metadata."));
      }

      if (!twitterTitle) {
        issues.push(createIssue("seo", "fail", route, "Missing Twitter metadata."));
      }

      if (h1Count === 0) {
        issues.push(createIssue("seo", "fail", route, "Missing H1."));
      }

      if (h1Count > 1) {
        issues.push(createIssue("seo", "warn", route, `Multiple H1 tags detected: ${h1Count}.`));
      }

      if (!hasJsonLd(html)) {
        issues.push(createIssue("schema", "fail", route, "Missing JSON-LD structured data."));
      }

      const cacheHeader = response.headers.get("x-nextjs-cache");
      if (!cacheHeader) {
        issues.push(createIssue("technical", "warn", route, "Static/ISR cache header not detected."));
      }

      const faqExpected = /faq|meaning|category|letter|origin|popular|rare|unique|modern|classic|cute|vintage|religious|biblical|nature|elegant|short/.test(route);
      if (faqExpected && !hasFaqSchema(html)) {
        issues.push(createIssue("schema", "warn", route, "FAQ schema not detected for this landing page."));
      }

      if (!internalLinks.length) {
        issues.push(createIssue("seo", "fail", route, "No internal links detected."));
      }

      const hasBreadcrumb = /breadcrumb/i.test(html);
      if (!hasBreadcrumb) {
        issues.push(createIssue("seo", "warn", route, "No breadcrumb markup or labels detected."));
      }

      const relatedSignals = /related|people also viewed|similar names|you may also like|trending/i.test(html);
      if (!relatedSignals) {
        issues.push(createIssue("content", "warn", route, "Related content section signal not found."));
      }

      if (seenContentHashes.has(contentHash)) {
        const other = seenContentHashes.get(contentHash);
        if (other !== route) {
          issues.push(createIssue("content", "warn", route, `Potential duplicate content with ${other}.`));
        }
      } else {
        seenContentHashes.set(contentHash, route);
      }

      for (const image of images) {
        if (!image.alt) {
          issues.push(createIssue("seo", "fail", route, "Image missing alt text."));
        }
        if (!image.width || !image.height) {
          issues.push(createIssue("performance", "warn", route, "Image missing width or height; may cause layout shift."));
        }
        if (!image.srcset) {
          issues.push(createIssue("performance", "warn", route, "Image missing responsive srcset."));
        }
      }

      if (!includesViewportMeta(html)) {
        issues.push(createIssue("accessibility", "fail", route, "Missing viewport meta for mobile compatibility."));
      }

      linkGraph.set(route, internalLinks);
    }

    for (const [source, links] of linkGraph.entries()) {
      for (const href of links) {
        if (!routes.includes(href) && !href.startsWith("/name/") && !href.startsWith("/letter/") && !href.startsWith("/origin/") && !href.startsWith("/meaning/")) {
          issues.push(createIssue("seo", "warn", source, `Internal link may point to non-generated route: ${href}`));
        }
      }
    }

    const linkedRoutes = new Set(["/"]);
    for (const links of linkGraph.values()) {
      for (const href of links) {
        linkedRoutes.add(href);
      }
    }

    for (const route of routes) {
      const isRoot = route === "/";
      const isLinked = linkedRoutes.has(route);
      if (!isRoot && !isLinked) {
        issues.push(createIssue("seo", "warn", route, "Potential orphan page: no internal links found to this route."));
      }
    }

    const lighthouse = await runLighthouseAudit(root, routes);
    issues.push(...lighthouse.issues);

    const browserAudit = await runBrowserAudit(root, routes);
    issues.push(...browserAudit.issues);

    const summary = summarizeIssues(issues);
    const failedCount = summary.fail;
    const status = failedCount === 0 ? "pass" : "fail";

    const indexedPages = routes.length - issues.filter((i) => i.category === "page" && i.severity === "fail").length;

    const report = {
      generatedAt: new Date().toISOString(),
      status,
      metrics: {
        totalPages: routes.length,
        generatedPages: routeManifest.routeCount,
        indexedPages,
        validationPassed: routes.length - failedCount,
        validationFailed: failedCount,
        seoIssues: issues.filter((i) => i.category === "seo").length,
        performanceIssues: issues.filter((i) => i.category === "performance").length,
        accessibilityIssues: issues.filter((i) => i.category === "accessibility").length,
        technicalIssues: issues.filter((i) => i.category === "technical" || i.category === "build").length
      },
      summary,
      lighthouse: lighthouse.summary,
      browser: browserAudit.summary,
      issues
    };

    await writeQaReports(root, report);

    if (status === "fail") {
      console.log(`Definition of Done validation failed with ${failedCount} failing checks.`);
      process.exitCode = 1;
      return;
    }

    console.log("Definition of Done validation passed.");
  } finally {
    server.kill("SIGTERM");
  }
}

async function validateIndexingEndpoints(issues) {
  const endpoints = [
    "/robots.txt",
    "/sitemap.xml",
    "/sitemap-index.xml",
    "/sitemap-names.xml",
    "/sitemap-letters.xml",
    "/sitemap-origins.xml",
    "/sitemap-categories.xml"
  ];

  for (const endpoint of endpoints) {
    const response = await fetch(`${SERVER_URL}${endpoint}`, { redirect: "manual" }).catch(() => null);
    if (!response || response.status !== 200) {
      issues.push(createIssue("indexing", "fail", endpoint, "Required indexing endpoint is missing or non-200."));
      continue;
    }

    const text = await response.text();
    if (endpoint === "/robots.txt") {
      if (!/sitemap-index\.xml/i.test(text)) {
        issues.push(createIssue("indexing", "fail", endpoint, "robots.txt missing sitemap index reference."));
      }
    }

    if (endpoint.includes("sitemap")) {
      if (!/urlset|sitemapindex/i.test(text)) {
        issues.push(createIssue("indexing", "fail", endpoint, "Sitemap payload format is invalid."));
      }
    }
  }
}

async function loadRouteManifest(root) {
  const manifestPath = path.join(root, "data", "generated", "routes.manifest.json");
  const raw = await readFile(manifestPath, "utf8");
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed.routes) || typeof parsed.routeCount !== "number") {
    throw new Error("Invalid routes manifest. Run npm run prebuild.");
  }

  return parsed;
}

async function runLighthouseAudit(root, routes) {
  const issues = [];

  const criticalRoutes = unique([
    "/",
    "/popular",
    "/search",
    routes.find((r) => r.startsWith("/name/")) ?? "/name",
    routes.find((r) => r.startsWith("/letter/")) ?? "/letter/a"
  ]);

  const hasLighthouse = await runCommandCapture("npx", ["lighthouse", "--version"], {
    cwd: root,
    env: { CI: "1" }
  });
  if (hasLighthouse.code !== 0) {
    issues.push(createIssue("performance", "warn", "global", "Lighthouse not available. Install it to measure scores."));
    return {
      summary: {
        measured: false,
        pages: []
      },
      issues
    };
  }

  const pageResults = [];

  for (const route of criticalRoutes) {
    const url = `${SERVER_URL}${route}`;
    const outputPath = path.join(root, "reports", `lighthouse-${sanitizeFile(route)}.json`);

    const result = await runCommandCapture(
      "npx",
      [
        "lighthouse",
        url,
        "--quiet",
        "--chrome-flags=--headless=new --no-sandbox",
        "--output=json",
        `--output-path=${outputPath}`
      ],
      { cwd: root, env: { CI: "1" } }
    );

    if (result.code !== 0) {
      issues.push(createIssue("performance", "warn", route, "Lighthouse execution failed for route."));
      continue;
    }

    const raw = await readFile(outputPath, "utf8");
    const lhr = JSON.parse(raw);

    const perf = Math.round((lhr.categories.performance.score ?? 0) * 100);
    const seo = Math.round((lhr.categories.seo.score ?? 0) * 100);
    const accessibility = Math.round((lhr.categories.accessibility.score ?? 0) * 100);
    const bestPractices = Math.round((lhr.categories["best-practices"].score ?? 0) * 100);

    pageResults.push({ route, perf, seo, accessibility, bestPractices });

    if (perf < 100) {
      issues.push(createIssue("performance", "warn", route, `Performance score ${perf} is below 100.`));
    }
    if (seo < 100) {
      issues.push(createIssue("seo", "warn", route, `SEO score ${seo} is below 100.`));
    }
    if (accessibility < 100) {
      issues.push(createIssue("accessibility", "warn", route, `Accessibility score ${accessibility} is below 100.`));
    }
    if (bestPractices < 100) {
      issues.push(createIssue("technical", "warn", route, `Best Practices score ${bestPractices} is below 100.`));
    }

    const lcp = lhr.audits["largest-contentful-paint"]?.numericValue ?? 0;
    const cls = lhr.audits["cumulative-layout-shift"]?.numericValue ?? 0;
    const inp = lhr.audits.interactive?.numericValue ?? 0;

    if (lcp > 2500) {
      issues.push(createIssue("performance", "warn", route, `LCP ${Math.round(lcp)}ms exceeds target.`));
    }
    if (cls > 0.1) {
      issues.push(createIssue("performance", "warn", route, `CLS ${cls.toFixed(3)} exceeds target.`));
    }
    if (inp > 200) {
      issues.push(createIssue("performance", "warn", route, `INP/interactive metric ${Math.round(inp)}ms exceeds target.`));
    }
  }

  return {
    summary: {
      measured: true,
      pages: pageResults
    },
    issues
  };
}

async function runBrowserAudit(root, routes) {
  const issues = [];

  const playwrightVersion = await runCommandCapture("npx", ["playwright", "--version"], {
    cwd: root,
    env: { CI: "1" }
  });
  if (playwrightVersion.code !== 0) {
    issues.push(
      createIssue(
        "technical",
        "warn",
        "global",
        "Playwright not available. Browser console/hydration validation was not executed."
      )
    );

    return {
      summary: {
        measured: false,
        scannedRoutes: 0
      },
      issues
    };
  }

  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    issues.push(
      createIssue(
        "technical",
        "warn",
        "global",
        "Playwright package is not installed. Browser console/hydration validation was skipped."
      )
    );

    return {
      summary: {
        measured: false,
        scannedRoutes: 0
      },
      issues
    };
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  const targetRoutes = unique([
    "/",
    "/popular",
    "/search",
    routes.find((r) => r.startsWith("/name/")) ?? "/name"
  ]);

  try {
    for (const route of targetRoutes) {
      const consoleErrors = [];
      page.removeAllListeners("console");
      page.on("console", (message) => {
        if (message.type() === "error") {
          consoleErrors.push(message.text());
        }
      });

      const response = await page.goto(`${SERVER_URL}${route}`, { waitUntil: "networkidle" });
      if (!response || response.status() !== 200) {
        issues.push(createIssue("technical", "fail", route, "Browser route navigation failed."));
        continue;
      }

      const html = await page.content();
      if (/hydration/i.test(html) && /error/i.test(html)) {
        issues.push(createIssue("technical", "warn", route, "Potential hydration error signature detected."));
      }

      if (consoleErrors.length > 0) {
        issues.push(createIssue("technical", "fail", route, `Console errors: ${consoleErrors.join(" | ")}`));
      }
    }
  } finally {
    await context.close();
    await browser.close();
  }

  return {
    summary: {
      measured: true,
      scannedRoutes: targetRoutes.length
    },
    issues
  };
}

function sanitizeFile(route) {
  return route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

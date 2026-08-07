import { writeFile } from "node:fs/promises";
import path from "node:path";

export function createIssue(category, severity, page, message) {
  return { category, severity, page, message };
}

export function summarizeIssues(issues) {
  const summary = {
    total: issues.length,
    fail: issues.filter((i) => i.severity === "fail").length,
    warn: issues.filter((i) => i.severity === "warn").length,
    byCategory: {}
  };

  for (const issue of issues) {
    if (!summary.byCategory[issue.category]) {
      summary.byCategory[issue.category] = { fail: 0, warn: 0, total: 0 };
    }

    summary.byCategory[issue.category].total += 1;
    summary.byCategory[issue.category][issue.severity] += 1;
  }

  return summary;
}

export async function writeQaReports(root, payload) {
  const reportDir = path.join(root, "reports");
  await writeFile(path.join(reportDir, "qa-dod-report.json"), JSON.stringify(payload, null, 2), "utf8");

  const md = buildMarkdown(payload);
  await writeFile(path.join(reportDir, "qa-dod-report.md"), md, "utf8");
}

function buildMarkdown(payload) {
  const lines = [
    "# Final QA Report",
    "",
    `Generated: ${payload.generatedAt}`,
    `Status: ${payload.status.toUpperCase()}`,
    `Total Pages: ${payload.metrics.totalPages}`,
    `Generated Pages: ${payload.metrics.generatedPages}`,
    `Indexed Pages: ${payload.metrics.indexedPages}`,
    `Validation Passed: ${payload.metrics.validationPassed}`,
    `Validation Failed: ${payload.metrics.validationFailed}`,
    `SEO Issues: ${payload.metrics.seoIssues}`,
    `Performance Issues: ${payload.metrics.performanceIssues}`,
    `Accessibility Issues: ${payload.metrics.accessibilityIssues}`,
    `Technical Issues: ${payload.metrics.technicalIssues}`,
    "",
    "## Issues"
  ];

  if (!payload.issues.length) {
    lines.push("- No issues detected.");
  } else {
    for (const issue of payload.issues) {
      lines.push(`- [${issue.severity.toUpperCase()}] ${issue.category} | ${issue.page} | ${issue.message}`);
    }
  }

  return `${lines.join("\n")}\n`;
}

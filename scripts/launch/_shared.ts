import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

export type Severity = "pass" | "warn" | "fail";

export type CheckResult = {
  id: string;
  title: string;
  severity: Severity;
  details: string;
};

export async function listFilesRecursive(dirPath: string): Promise<string[]> {
  const entries = await readdir(dirPath, { withFileTypes: true });
  const results = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        return listFilesRecursive(fullPath);
      }

      return [fullPath];
    })
  );

  return results.flat();
}

export function toPosix(input: string): string {
  return input.replace(/\\/g, "/");
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    const info = await stat(filePath);
    return info.isFile();
  } catch {
    return false;
  }
}

export async function dirExists(dirPath: string): Promise<boolean> {
  try {
    const info = await stat(dirPath);
    return info.isDirectory();
  } catch {
    return false;
  }
}

export async function readUtf8(filePath: string): Promise<string> {
  return readFile(filePath, "utf8");
}

export function slugifySegment(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, "-");
}

export function normalizeUrlPath(urlPath: string): string {
  const lower = urlPath.trim().toLowerCase();
  if (lower === "/") {
    return lower;
  }

  return lower.endsWith("/") ? lower.slice(0, -1) : lower;
}

export function routePatternToRegex(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\\\[([^\]]+)\\\]/g, "[^/]+");
  return new RegExp(`^${escaped}$`);
}

export async function writeJson(filePath: string, value: unknown) {
  await writeFile(filePath, JSON.stringify(value, null, 2), "utf8");
}

export async function writeText(filePath: string, value: string) {
  await writeFile(filePath, value, "utf8");
}

export function summarize(results: CheckResult[]) {
  const pass = results.filter((r) => r.severity === "pass").length;
  const warn = results.filter((r) => r.severity === "warn").length;
  const fail = results.filter((r) => r.severity === "fail").length;

  return {
    total: results.length,
    pass,
    warn,
    fail
  };
}

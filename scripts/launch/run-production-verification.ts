import { spawn } from "node:child_process";
import path from "node:path";
import { writeJson } from "./_shared";

type Step = {
  name: string;
  command: string;
  args: string[];
};

const steps: Step[] = [
  { name: "typecheck", command: "npm", args: ["run", "typecheck"] },
  { name: "lint", command: "npm", args: ["run", "lint"] },
  { name: "build", command: "npm", args: ["run", "build"] }
];

async function runStep(step: Step) {
  return new Promise<{ name: string; code: number | null }>((resolve) => {
    const child = spawn(step.command, step.args, {
      stdio: "inherit",
      shell: true,
      cwd: process.cwd()
    });

    child.on("exit", (code) => {
      resolve({ name: step.name, code });
    });
  });
}

async function main() {
  const results: Array<{ name: string; code: number | null }> = [];

  for (const step of steps) {
    const result = await runStep(step);
    results.push(result);

    if (result.code !== 0) {
      break;
    }
  }

  const failed = results.find((item) => item.code !== 0);

  await writeJson(path.join(process.cwd(), "reports", "production-verification.json"), {
    generatedAt: new Date().toISOString(),
    failed: failed?.name ?? null,
    results
  });

  if (failed) {
    console.log(`Production verification failed at: ${failed.name}`);
    process.exit(1);
  }

  console.log("Production verification passed.");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

import { spawnSync } from "node:child_process";

if (process.env.CONTEXT === "production") {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is required for production database migrations.",
    );
  }

  const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
  const result = spawnSync(
    command,
    ["--filter", "@workspace/db", "run", "migrate"],
    {
      stdio: "inherit",
      shell: process.platform === "win32",
    },
  );

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

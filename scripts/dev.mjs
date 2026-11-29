import { spawn } from "node:child_process";

const nodeOptions = [process.env.NODE_OPTIONS, "--max-http-header-size=65536"]
  .filter(Boolean)
  .join(" ");

const child = spawn("npx", ["next", "dev", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NODE_OPTIONS: nodeOptions },
});

child.on("exit", (code) => process.exit(code ?? 0));

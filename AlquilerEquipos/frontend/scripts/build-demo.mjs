import { spawnSync } from "node:child_process";
const run = (args) => {
  const r = spawnSync(process.execPath, args, {
    stdio: "inherit",
    env: {
      ...process.env,
      VITE_DEMO_MODE: "true",
      VITE_WINDOWS_LOCAL: "false",
    },
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run(["scripts/notices.mjs"]);
run(["node_modules/typescript/bin/tsc", "-b"]);
run(["node_modules/vite/bin/vite.js", "build"]);

const { spawn } = require("node:child_process");

const expoCli = require.resolve("expo/bin/cli");
const child = spawn(process.execPath, [expoCli, "start", ...process.argv.slice(2)], {
  env: process.env,
  stdio: "inherit",
  windowsHide: true,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exitCode = code ?? 1;
});


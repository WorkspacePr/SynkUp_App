const { existsSync } = require("node:fs");
const { spawn } = require("node:child_process");

const deadLocalProxy = /^https?:\/\/127\.0\.0\.1:9\/?$/i;

for (const name of ["HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"]) {
  if (deadLocalProxy.test(process.env[name] ?? "")) {
    delete process.env[name];
  }
}

if (
  process.env.NODE_EXTRA_CA_CERTS &&
  !existsSync(process.env.NODE_EXTRA_CA_CERTS)
) {
  delete process.env.NODE_EXTRA_CA_CERTS;
}

const expoCli = require.resolve("expo/bin/cli");
const child = spawn(process.execPath, [expoCli, "start", ...process.argv.slice(2)], {
  env: process.env,
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exitCode = code ?? 1;
});


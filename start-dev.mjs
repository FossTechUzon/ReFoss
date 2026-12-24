import { spawn } from "node:child_process";

const isWin = process.platform === "win32";

function runProcess(name, command, args, colorCode) {
  const child = spawn(command, args, {
    stdio: ["ignore", "pipe", "pipe"],
    shell: isWin,
  });

  const prefix = `\x1b[${colorCode}m[${name}]\x1b[0m `;

  child.stdout.on("data", (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.length > 0) process.stdout.write(`${prefix}${line}\n`);
    }
  });

  child.stderr.on("data", (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.length > 0) process.stderr.write(`${prefix}${line}\n`);
    }
  });

  child.on("exit", (code) => {
    process.stdout.write(`${prefix}exited with code ${code ?? 0}\n`);
  });

  return child;
}

const api = runProcess("API", "dotnet", ["run", "--project", "backend/src/ReFoss.Api/ReFoss.Api.csproj"], "36");
const web = runProcess("WEB", "npm", ["--prefix", "frontend", "run", "dev:super-admin"], "32");

function shutdown() {
  api.kill("SIGINT");
  web.kill("SIGINT");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

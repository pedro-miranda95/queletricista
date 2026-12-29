// Arranca a app no computador. Com --telemovel, fica também acessível na rede Wi-Fi.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const telemovel = process.argv.includes("--telemovel");
const [maior, menor] = process.versions.node.split(".").map(Number);
if (maior < 22 || (maior === 22 && menor < 12)) {
  console.error(`Precisa do Node.js 22.12 ou superior (tem o ${process.versions.node}). Descarregue-o em https://nodejs.org`);
  process.exit(1);
}
if (!existsSync(`${raiz}.dev.vars`)) writeFileSync(`${raiz}.dev.vars`, "DEV_USER_EMAIL=local@computador\n");


const correr = (args, opcoes) => spawnSync(process.execPath, args, { cwd: raiz, ...opcoes });

const bd = correr(["node_modules/wrangler/bin/wrangler.js", "d1", "migrations", "apply", "DB", "--local", "--persist-to", "dados"], {
  stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" },
});
if (bd.status !== 0) {
  console.error("Não foi possível preparar a base de dados.\n", bd.stdout, bd.stderr);
  process.exit(1);
}

console.log("\n  QuEletricista\n  No computador:  http://localhost:5173");
if (telemovel) {
  const ips = Object.entries(networkInterfaces())
    .filter(([nome]) => !/vethernet|wsl|virtualbox|vmware|docker|loopback/i.test(nome))
    .flatMap(([, lista]) => lista.filter((i) => i.family === "IPv4" && !i.internal && !i.address.startsWith("169.254.")).map((i) => i.address));
  for (const ip of ips) console.log(`  No telemóvel:   http://${ip}:5173   (na mesma rede Wi-Fi)`);
  console.log("  Atenção: neste modo não há login. Use só numa rede de confiança.");
}
console.log("  Para sair: Ctrl+C\n");
const app = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--logLevel", "warn", ...(process.env.SEM_BROWSER ? [] : ["--open"]), ...(telemovel ? ["--host"] : [])], { cwd: raiz, stdio: "inherit" });
app.on("exit", (codigo) => process.exit(codigo ?? 0));

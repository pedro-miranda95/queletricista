// Copia a pasta "dados" (orçamentos e ficheiros) para "copias/<data>". Feche a app antes.
import { cpSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
if (!existsSync(`${raiz}dados`)) {
  console.error("Ainda não há dados para copiar.");
  process.exit(1);
}
const destino = `copias/${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}`;
cpSync(`${raiz}dados`, raiz + destino, { recursive: true });
console.log(`Cópia guardada em ${destino}`);

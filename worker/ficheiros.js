import { Erro } from "./erro.js";

const MAXIMO = 25 * 1024 * 1024; // limite do Workers KV por ficheiro
const ABRIR_NO_BROWSER = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp", "image/gif"]);

export async function guardar(request, env, email) {
  let nome;
  try {
    nome = decodeURIComponent(request.headers.get("x-nome") || "");
  } catch {
    throw new Erro(400, "Nome de ficheiro inválido.");
  }
  // eslint-disable-next-line no-control-regex
  nome = nome.replace(/[\u0000-\u001f\\/?#%"]/g, "_").trim().slice(-120) || "ficheiro";
  if (Number(request.headers.get("content-length")) > MAXIMO) throw new Erro(413, "O ficheiro tem mais de 25 MB.");
  const conteudo = await request.arrayBuffer();
  if (!conteudo.byteLength) throw new Erro(400, "O ficheiro está vazio.");
  if (conteudo.byteLength > MAXIMO) throw new Erro(413, "O ficheiro tem mais de 25 MB.");
  const id = crypto.randomUUID();
  const tipo = (request.headers.get("content-type") || "application/octet-stream").slice(0, 100);
  await env.FICHEIROS.put(id, conteudo, { metadata: { nome, tipo, email } });
  return { file_url: `/api/ficheiros/${id}/${encodeURIComponent(nome)}` };
}

export async function abrir(env, id) {
  const { value, metadata } = await env.FICHEIROS.getWithMetadata(id, "stream");
  if (!value) throw new Erro(404, "Ficheiro não encontrado.");
  const seguro = ABRIR_NO_BROWSER.has(metadata?.tipo);
  const nome = encodeURIComponent(metadata?.nome || "ficheiro").replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(value, {
    headers: {
      // Os outros tipos são sempre descarregados, para nenhum ficheiro correr como página da app.
      "Content-Type": seguro ? metadata.tipo : "application/octet-stream",
      "Content-Disposition": `${seguro ? "inline" : "attachment"}; filename*=UTF-8''${nome}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}

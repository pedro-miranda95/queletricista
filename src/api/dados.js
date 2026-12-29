// Pedidos à API da app (worker/index.js).
async function pedir(caminho, opcoes = {}) {
  let resposta;
  try {
    resposta = await fetch(`/api/${caminho}`, { ...opcoes, headers: { "X-Requested-With": "XMLHttpRequest", ...opcoes.headers } });
  } catch {
    throw new Error("Sem ligação ao servidor.");
  }
  if (resposta.status === 401 || resposta.status === 403) throw new Error("Sessão expirada. Atualize a página para entrar de novo.");
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || dados === null) throw new Error(dados?.erro || "Não foi possível contactar o servidor.");
  return dados;
}

const enviarJson = (method, dados) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados) });
const url = (id) => `orcamentos/${encodeURIComponent(id)}`;

export const Orcamentos = {
  listar: () => pedir("orcamentos"),
  obter: (id) => pedir(url(id)),
  criar: (dados) => pedir("orcamentos", enviarJson("POST", dados)),
  alterar: (id, dados) => pedir(url(id), enviarJson("PUT", dados)),
  eliminar: (id) => pedir(url(id), { method: "DELETE" }),
};

export const enviarFicheiro = (file) =>
  pedir("ficheiros", {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream", "X-Nome": encodeURIComponent(file.name || "ficheiro") },
    body: file,
  });

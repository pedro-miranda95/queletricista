import { AcessoNaoConfigurado, lerEmail } from "./acesso.js";
import { alterar, criar, eliminar, listar, obter } from "./dados.js";
import { Erro } from "./erro.js";
import { abrir, guardar } from "./ficheiros.js";

const responder = (dados, status = 200) => Response.json(dados, { status, headers: { "Cache-Control": "no-store" } });
const recusar = (status, mensagem) =>
  new Response(mensagem, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

const lerJson = (request) => request.json().catch(() => { throw new Erro(400, "Dados inválidos."); });

async function api(request, env, email, partes) {
  const [recurso, id, extra] = partes;
  const metodo = request.method;

  if (recurso === "ficheiros") {
    if (metodo === "POST" && !id) return responder(await guardar(request, env, email), 201);
    if (metodo === "GET" && id) return abrir(env, id);
  } else if (recurso === "orcamentos" && !extra) {
    if (!id && metodo === "GET") return responder(await listar(env.DB));
    if (!id && metodo === "POST") return responder(await criar(env.DB, email, await lerJson(request)), 201);
    if (id && metodo === "GET") return responder(await obter(env.DB, id));
    if (id && metodo === "PUT") return responder(await alterar(env.DB, id, await lerJson(request)));
    if (id && metodo === "DELETE") return responder(await eliminar(env.DB, id));
  }
  throw new Erro(404, "Endereço não encontrado.");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Um pedido de escrita vindo de outro site é recusado, mesmo com sessão válida.
    const origem = request.headers.get("origin");
    if (!["GET", "HEAD"].includes(request.method) && origem && origem !== url.origin) return recusar(403, "Pedido recusado.");

    let email;
    try {
      email = await lerEmail(request, env);
    } catch (erro) {
      if (!(erro instanceof AcessoNaoConfigurado)) throw erro;
      return recusar(503, "Falta configurar o Cloudflare Access (TEAM_DOMAIN e POLICY_AUD).");
    }
    if (!email) return recusar(403, "Sem acesso. Entre através do Cloudflare Access.");

    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      return await api(request, env, email, url.pathname.slice(5).split("/").filter(Boolean));
    } catch (erro) {
      if (erro instanceof Erro) return responder({ erro: erro.message }, erro.status);
      console.error(erro);
      return responder({ erro: "Erro interno." }, 500);
    }
  },
};

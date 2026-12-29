import { createRemoteJWKSet, jwtVerify } from "jose";

export class AcessoNaoConfigurado extends Error {}

let chaves;

// E-mail de quem faz o pedido, segundo o Cloudflare Access; null se não houver sessão válida.
export async function lerEmail(request, env) {
  // import.meta.env.DEV é falso na versão publicada, por isso este atalho não vai no build.
  if (import.meta.env.DEV && env.DEV_USER_EMAIL) return env.DEV_USER_EMAIL.toLowerCase();

  const dominio = (env.TEAM_DOMAIN || "").replace(/\/+$/, "");
  if (!dominio || !env.POLICY_AUD) throw new AcessoNaoConfigurado();

  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token) return null;
  chaves ??= createRemoteJWKSet(new URL(`${dominio}/cdn-cgi/access/certs`));
  try {
    const { payload } = await jwtVerify(token, chaves, { issuer: dominio, audience: env.POLICY_AUD, algorithms: ["RS256"] });
    return typeof payload.email === "string" && payload.email ? payload.email.toLowerCase() : null;
  } catch (erro) {
    console.warn("Sessão recusada:", erro?.code || erro?.message);
    return null;
  }
}

import { Erro } from "./erro.js";

const texto = (v) => typeof v === "string" && v.length <= 20000;
const objeto = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const numero = (v) => v === null || (typeof v === "number" && Number.isFinite(v) && v >= 0);
const ligacao = (v) => texto(v) && (v === "" || v.startsWith("/api/ficheiros/") || v.startsWith("https://"));

const CAMPOS = {
  nome: texto, telefone: texto, email: texto, local: texto, tecnico: texto, data_orcamento: texto, data_envio: texto, notas: texto,
  valor: numero, valor_pago: numero, dias_previstos: numero, validade: numero,
  com_iva: (v) => typeof v === "boolean",
  estado: (v) => ["Rascunho", "Enviado", "Aceite", "Em execução", "Terminado", "Recusado"].includes(v),
  datas_obra: (v) => Array.isArray(v) && v.length <= 1000 && v.every(texto),
  ficheiro_material: ligacao, ficheiro_trabalho: ligacao,
  assistente: (v) => v === null || objeto(v), // respostas dadas no assistente
  edicoes: (v) => v === null || objeto(v), // listas alteradas à mão
};

function validar(corpo) {
  if (!objeto(corpo)) throw new Erro(400, "Dados inválidos.");
  const limpo = {};
  for (const [nome, valor] of Object.entries(corpo)) {
    if (!Object.hasOwn(CAMPOS, nome)) continue;
    if (!CAMPOS[nome](valor)) throw new Erro(400, `Valor inválido em "${nome}".`);
    limpo[nome] = valor;
  }
  return limpo;
}

function exigir(dados) {
  if (!dados.nome?.trim()) throw new Erro(400, "Falta o nome do cliente.");
  const json = JSON.stringify(dados);
  if (json.length > 1_000_000) throw new Erro(413, "Orçamento demasiado grande.");
  return json;
}

const paraCliente = (r) => ({ ...JSON.parse(r.dados), id: r.id, numero: `${r.ano}-${String(r.seq).padStart(3, "0")}`, criado_em: r.criado_em, alterado_em: r.alterado_em });

export async function listar(db) {
  const { results } = await db.prepare("SELECT * FROM orcamentos ORDER BY criado_em DESC").all();
  return results.map((r) => {
    const { assistente, edicoes: _e, ...resumo } = paraCliente(r);
    return { ...resumo, tem_assistente: !!assistente };
  });
}

export async function obter(db, id) {
  const r = await db.prepare("SELECT * FROM orcamentos WHERE id = ?").bind(id).first();
  if (!r) throw new Erro(404, "Orçamento não encontrado.");
  return paraCliente(r);
}

// O id vem da app: se a resposta se perder e o pedido for repetido, não cria um orçamento em duplicado.
export async function criar(db, email, corpo) {
  const id = typeof corpo?.id === "string" && /^[0-9a-f]{32}$/.test(corpo.id) ? corpo.id : crypto.randomUUID().replaceAll("-", "");
  const json = exigir({ estado: "Rascunho", valor: null, valor_pago: 0, com_iva: false, ...validar(corpo) });
  const agora = new Date().toISOString();
  const ano = Number(agora.slice(0, 4));
  await db.prepare(
    `INSERT INTO orcamentos (id, ano, seq, dados, criado_por, criado_em, alterado_em)
     SELECT ?1, ?2, COALESCE((SELECT MAX(seq) FROM orcamentos WHERE ano = ?2), 0) + 1, ?3, ?4, ?5, ?5
     WHERE NOT EXISTS (SELECT 1 FROM orcamentos WHERE id = ?1)`,
  ).bind(id, ano, json, email, agora).run();
  return obter(db, id);
}

// Só muda os campos recebidos, para o telemóvel e o computador não se anularem.
export async function alterar(db, id, corpo) {
  const { id: _i, numero: _n, criado_em: _c, alterado_em: _a, ...atual } = await obter(db, id);
  const json = exigir({ ...atual, ...validar(corpo) });
  await db.prepare("UPDATE orcamentos SET dados = ?, alterado_em = ? WHERE id = ?").bind(json, new Date().toISOString(), id).run();
  return obter(db, id);
}

export async function eliminar(db, id) {
  const { meta } = await db.prepare("DELETE FROM orcamentos WHERE id = ?").bind(id).run();
  if (!meta.changes) throw new Erro(404, "Orçamento não encontrado.");
  return { ok: true };
}

export const INTERRUTORES = [
  ["simples", "Interruptor simples"],
  ["lustre", "Interruptor de lustre"],
  ["escada", "Interruptor de escada"],
  ["escadaDuplo", "Interruptor de escada duplo"],
  ["triplo", "Interruptor triplo"],
  ["inversorGrupo", "Inversor de grupo"],
  ["estore", "Interruptor de estore"],
];

const INTERR_MATERIAL = {
  simples: ["Interruptor simples", "Tecla simples"],
  lustre: ["Interruptor lustre", "Tecla dupla"],
  escada: ["Comutador de escada", "Tecla simples"],
  escadaDuplo: ["Comutador de escada duplo", "Tecla dupla"],
  triplo: ["Comutador triplo", "Tecla tripla"],
  inversorGrupo: ["Inversor de grupo", "Tecla simples"],
  estore: ["Interruptor de estore", "Tecla simples"],
};

export const EQUIPAMENTOS = [
  { key: "loica", nome: "Máquina L. Loiça", secao: 2.5, circuito: true },
  { key: "roupa", nome: "Máquina L. Roupa", secao: 2.5, circuito: true },
  { key: "secar", nome: "Máquina S. Roupa", secao: 2.5, circuito: true },
  { key: "termo", nome: "Termoacumulador", secao: 2.5, circuito: true },
  { key: "bombaCalor", nome: "Bomba de calor", secao: 2.5, circuito: true },
  { key: "forno", nome: "Forno", secao: 4, circuito: true },
  { key: "placa", nome: "Placa", secao: 4, circuito: true },
  { key: "fogao", nome: "Fogão Gás", secao: 2.5 },
  { key: "esquentador", nome: "Esquentador", secao: 2.5 },
  { key: "exaustor", nome: "Exaustor", secao: 2.5 },
  { key: "outro", nome: "Outro", secao: 2.5 },
];

export const ACESSORIOS_CALHA = [
  ["exterior", "Ângulo exterior"],
  ["interior", "Ângulo interior"],
  ["plano", "Ângulo plano"],
  ["t", "T"],
  ["topo", "Topo"],
  ["junta", "Junta"],
];

export const IS_INTERR = [
  "1 Tecla Luz Teto / 1 Tecla p/ Ventax",
  "1 Tecla Luz Teto + Ventax",
  "1 Tecla Luz Teto + Ventax / 1 Tecla p/ Espelho",
  "1 Tecla Luz Teto / 1 Tecla p/ Espelho",
];

export const VP_FUNCOES = ["Voz/Áudio", "Vídeo", "Wi-Fi", "Telefone", "Monitor"];
export const LED_CORES = ["Quente 3000k", "Neutro 4000k", "Frio 6000k"];
export const INSTALACAO = ["Embutir", "Saliente"];
export const ESP_LABELS = ["Simples", "Duplo", "Triplo"];
export const CORES_FIO = ["Amarelo/verde", "Preto", "Azul"];
export const FOCOS = [
  ["pequenos", "Pequenos", "pequeno"],
  ["medios", "Médios", "médio"],
  ["grandes", "Grandes", "grande"],
];

export const CABOS = [
  {
    group: "Cabo RZ1",
    prefix: "Cabo RZ1",
    items: [["rz1_1_5", "3G1.5mm²"], ["rz1_2_5", "3G2.5mm²"], ["rz1_4", "3G4mm²"], ["rz1_6", "3G6mm²"], ["rz1_10", "3G10mm²"]],
  },
  {
    group: "Fio V",
    prefix: "Fio V",
    cores: true,
    items: [["fio_0_75", "0.75mm²"], ["fio_1_5", "1.5mm²"], ["fio_2_5", "2.5mm²"], ["fio_4", "4mm²"], ["fio_6", "6mm²"], ["fio_10", "10mm²"]],
  },
  {
    group: "Tubo Anelado",
    prefix: "Tubo anelado",
    items: [["tubo_16", "16mm"], ["tubo_20", "20mm"], ["tubo_32", "32mm"]],
  },
  {
    group: "Tubo cabelado",
    prefix: "Tubo cabelado",
    items: [["tcb_1_5", "3x1.5mm²"], ["tcb_2_5", "3x2.5mm²"], ["tcb_4", "3x4mm²"]],
  },
  {
    group: "Outros cabos",
    prefix: "",
    items: [["coax", "Cabo coaxial"], ["ethernet", "Cabo Ethernet (UTP cat6)"]],
  },
];

const zeroInterr = () => ({ simples: 0, lustre: 0, escada: 0, escadaDuplo: 0, triplo: 0, inversorGrupo: 0, estore: 0 });
const zeroEspelhos = () => ({ simples: 0, duplos: 0, triplos: 0, quadrapulos: 0 });
const zeroFocos = () => ({ pequenos: 0, medios: 0, grandes: 0 });
const div = (key, nome, n, extra = {}) => ({
  key, nome, n, tomadas: 0, net: 0, interr: zeroInterr(), espelhos: zeroEspelhos(), obturador: 0, aplique: 0,
  tvTerminal: 0, tvPassagem: 0, focos: zeroFocos(), pontoLuz: 0, fitaLedMetros: 0, ...extra,
});

export const DEFAULT_STATE = {
  obra: { nome: "", local: "", tecnico: "Ricardo Queirós", data: new Date().toISOString().slice(0, 10) },
  divisoes: [
    div("cozinha", "Cozinha", 0),
    div("sala", "Sala", 0),
    div("hall", "Hall", 0),
    div("corredor", "Corredor", 0),
    div("dispensa", "Despensa", 0),
    div("quarto", "Quarto", 0),
    div("escritorio", "Escritório", 0),
    div("varanda", "Varanda", 0),
    div("garagem", "Garagem", 0),
    div("exterior", "Exterior", 0),
    div("is", "I.S.", 0),
    div("outro", "Outro", 0),
  ],
  equipamentos: {
    loica: false, roupa: false, secar: false, termo: false, bombaCalor: false, forno: false,
    placa: false, fogao: false, esquentador: false, exaustor: false, outro: false,
  },
  equipOutros: [],
  cabos: {
    rz1_1_5: 0, rz1_2_5: 0, rz1_4: 0, rz1_6: 0, rz1_10: 0,
    fio_0_75: 0, fio_1_5: 0, fio_2_5: 0, fio_4: 0, fio_6: 0, fio_10: 0,
    tubo_16: 0, tubo_20: 0, tubo_32: 0,
    tcb_1_5: 0, tcb_2_5: 0, tcb_4: 0,
    coax: 0, ethernet: 0,
  },
  cores: { fio_0_75: [], fio_1_5: [], fio_2_5: [], fio_4: [], fio_6: [], fio_10: [] },
  calhas: { marca: "", medidas: "", metros: 0, exterior: 0, interior: 0, plano: 0, t: 0, topo: 0 },
  aparelhagem: { marca: "Efapel", modelo: "Logus 90", cor: "Branco" },
  quadro: {
    marcaQuadro: "", modeloQuadro: "",
    tipo: "Monofásico", terra: "Sim", instalacao: "Embutir", largura: "", altura: "",
    d10: 0, d16: 0, d20: 0, d32: 0, diferencial: "", campainha: false, videoporteiro: false, vpFuncoes: [],
    vpMarca: "", vpModelo: "",
  },
  led: "Quente 3000k",
  is: { ventaxOn: false, ventaxQ: 0, espelhoOn: false, espelhoQ: 0, toalheiroOn: false, toalheiroQ: 0, interrTipo: "" },
  caixas: { derivacaoExtra: 0, aparelhagemExtra: 0, apliqueExtra: 0 },
  candeeiros: 0,
  trabalhosExtra: [],
  observacoes: "",
  opcoes: { marcarRocos: false, removerAparelhagem: false, etiquetar: false, ligarFornoPlaca: false },
};

export const novaDivisao = (key, nome) => div(key, nome, 1);

export const novoEstado = () => {
  const s = JSON.parse(JSON.stringify(DEFAULT_STATE));
  s.obra.data = new Date().toISOString().slice(0, 10);
  return s;
};

const medidaQuadro = (q) => (q.largura && q.altura ? `${q.largura}x${q.altura}cm` : "");

export function gerar(state) {
  const { divisoes, equipamentos, cabos, cores, calhas, quadro, is: isd, opcoes, caixas, led, candeeiros, equipOutros, trabalhosExtra, observacoes } = state;
  const ap = [state.aparelhagem.marca, state.aparelhagem.modelo, state.aparelhagem.cor]
    .map((x) => (x || "").trim()).filter(Boolean).join(" ");

  const soma = (f) => divisoes.reduce((acc, d) => acc + (f(d) || 0) * (d.n || 0), 0);
  const totTomadas = soma((d) => d.tomadas);
  const totLuz = soma((d) => d.pontoLuz);
  const focosTot = zeroFocos();
  divisoes.forEach((d) => {
    const n = d.n || 0;
    FOCOS.forEach(([k]) => { focosTot[k] += (d.focos?.[k] || 0) * n; });
  });
  const totFocos = focosTot.pequenos + focosTot.medios + focosTot.grandes;
  const totNet = soma((d) => d.net || 0);
  const totFita = soma((d) => d.fitaLedMetros);
  const totObturador = soma((d) => d.obturador);
  const totAplique = soma((d) => d.aplique);
  const tvT = soma((d) => d.tvTerminal);
  const tvP = soma((d) => d.tvPassagem);
  const iQ = (k) => soma((d) => d.interr?.[k] || 0);
  const totInterr = INTERRUTORES.reduce((a, [k]) => a + iQ(k), 0);
  const isDiv = divisoes.find((d) => d.key === "is");
  const isTomadas = (isDiv?.tomadas || 0) * (isDiv?.n || 0);
  const outroEq = EQUIPAMENTOS.find((e) => e.key === "outro");
  const equipSel = EQUIPAMENTOS.filter((e) => e.key !== "outro" && equipamentos[e.key]);
  const outrosNomes = equipamentos.outro ? (equipOutros || []).map((x) => (x || "").trim()).filter(Boolean) : [];
  const totalPontos = totTomadas + totLuz + totFocos + tvT + tvP + totInterr;
  const acessorios = ACESSORIOS_CALHA.reduce((a, [k]) => a + (calhas[k] || 0), 0);
  const nomeQ = [quadro.marcaQuadro, quadro.modeloQuadro].map((x) => (x || "").trim()).filter(Boolean).join(" ");
  const med = medidaQuadro(quadro);

  const espTot = zeroEspelhos();
  divisoes.forEach((d) => {
    const n = d.n || 0;
    Object.keys(espTot).forEach((k) => { espTot[k] += (d.espelhos?.[k] || 0) * n; });
  });

  // ---------- Trabalhos ----------
  const t = [];
  if (opcoes.marcarRocos) t.push("Marcação de roços para passagem de tubos para novas tomadas, interruptores e quadro elétrico");
  if (opcoes.removerAparelhagem) t.push("Remover toda a aparelhagem existente (tomadas / interruptores)");
  if (totalPontos) t.push(`Instalar novas caixas de aparelhagem e passagem de tubo anelado (${totalPontos} pontos)`);

  divisoes.filter((d) => d.n > 0).forEach((d) => {
    const p = [];
    if (d.tomadas) p.push(`${d.tomadas * d.n} tomadas`);
    INTERRUTORES.forEach(([k, label]) => { const q = (d.interr[k] || 0) * d.n; if (q) p.push(`${q} ${label.toLowerCase()}`); });
    if (d.pontoLuz) p.push(`${d.pontoLuz * d.n} ponto(s) de iluminação`);
    const detalheFocos = FOCOS.filter(([k]) => d.focos?.[k] > 0).map(([k, label]) => `${d.focos[k] * d.n} ${label.toLowerCase()}`).join(", ");
    if (detalheFocos) p.push(`focos led (${detalheFocos})`);
    if (d.net) p.push(`${d.net * d.n} tomada(s) de internet`);
    if (d.fitaLedMetros) p.push(`${d.fitaLedMetros * d.n} m de fita led`);
    if (d.obturador) p.push(`${d.obturador * d.n} obscurador(es) de tomada c/ tampa`);
    if (d.tvTerminal) p.push(`${d.tvTerminal * d.n} tomada(s) TV terminal`);
    if (d.tvPassagem) p.push(`${d.tvPassagem * d.n} tomada(s) TV passagem`);
    if (p.length) t.push(`${d.nome || "Divisão"}${d.n > 1 ? ` (${d.n}x)` : ""}: ${p.join(", ")}`);
  });

  equipSel.forEach((e) => t.push(`Passagem de tubo anelado e fio de ${e.secao}mm para alimentar ${e.nome}${e.circuito ? " (circuito próprio, ligação direta ao quadro elétrico)" : ""}`));
  outrosNomes.forEach((nome) => t.push(`Passagem de tubo anelado e fio de ${outroEq.secao}mm para alimentar ${nome}`));
  if (tvT || tvP) t.push("Passagem de tubo e cabo coaxial para tomadas de TV");
  if (calhas.metros) t.push(`Instalação de calha técnica (${calhas.metros} metros${acessorios ? `, ${acessorios} acessórios` : ""})`);

  if (med || nomeQ || quadro.d10 || quadro.d16 || quadro.d20 || quadro.d32 || quadro.diferencial) {
    t.push(`Montagem de quadro elétrico${nomeQ ? ` ${nomeQ}` : ""} ${quadro.tipo.toLowerCase()}, ${quadro.instalacao.toLowerCase()}${med ? `, ${med}` : ""}${quadro.terra === "Sim" ? ", com ligação à terra" : ""}`);
  }
  if (quadro.campainha) t.push("Instalação de campainha");
  const nomeVp = [quadro.vpMarca, quadro.vpModelo].map((x) => (x || "").trim()).filter(Boolean).join(" ");
  if (quadro.videoporteiro) t.push(`Instalação de vídeo porteiro${nomeVp ? ` ${nomeVp}` : ""}${quadro.vpFuncoes.length ? ` (${quadro.vpFuncoes.join(", ")})` : ""}`);

  if (isd.ventaxOn && isd.ventaxQ) t.push(`Instalação de ${isd.ventaxQ} ventax na I.S.`);
  if (isd.espelhoOn && isd.espelhoQ) t.push(`Instalação de ${isd.espelhoQ} espelho(s) de lavatório`);
  if (isd.toalheiroOn && isd.toalheiroQ) t.push(`Instalação de ${isd.toalheiroQ} toalheiro(s) elétrico(s)`);
  if (isd.interrTipo) t.push(`Instalação de interruptor de I.S.: ${isd.interrTipo}`);

  if (candeeiros) t.push(`Instalação de ${candeeiros} candeeiro(s)`);
  if (opcoes.etiquetar) t.push("Etiquetagem do quadro de disjuntores existente");
  if (opcoes.ligarFornoPlaca && (equipamentos.forno || equipamentos.placa)) t.push("Ligação do forno e placa");
  (trabalhosExtra || []).map((x) => (x || "").trim()).filter(Boolean).forEach((x) => t.push(x));

  // ---------- Material ----------
  const m = [];
  CABOS.forEach(({ prefix, items, cores: comCores }) => items.forEach(([k, label]) => {
    const v = cabos[k] || 0;
    if (!v) return;
    const nome = [prefix, label].filter(Boolean).join(" ");
    if (comCores) {
      const cs = cores[k] || [];
      if (!cs.length) m.push(`1x ${nome} ${v} metros`);
      else cs.forEach((c) => m.push(`1x ${nome} ${v} metros ${c}`));
    } else {
      m.push(`1x ${nome} ${v} metros`);
    }
  }));

  if (totTomadas) m.push(`${totTomadas}x Tomada 2P+T ${ap}`.trim());
  if (totTomadas - isTomadas) m.push(`${totTomadas - isTomadas}x Centro tomada ${ap}`.trim());
  if (isTomadas) m.push(`${isTomadas}x Centro tomada c/ tampa ${ap}`.trim());
  if (tvT) m.push(`${tvT}x Tomada TV terminal ${ap}`.trim());
  if (tvP) m.push(`${tvP}x Tomada TV passagem ${ap}`.trim());
  if (totNet) m.push(`${totNet}x Tomada de internet ${ap}`.trim());

  const teclas = {};
  INTERRUTORES.forEach(([k]) => {
    const q = iQ(k);
    if (!q) return;
    const [mec, tecla] = INTERR_MATERIAL[k];
    m.push(`${q}x ${mec} ${ap}`.trim());
    teclas[tecla] = (teclas[tecla] || 0) + q;
  });
  Object.entries(teclas).forEach(([k, v]) => m.push(`${v}x ${k} ${ap}`.trim()));

  FOCOS.forEach(([k, , mat]) => { if (focosTot[k]) m.push(`${focosTot[k]}x Foco led ${mat} ${led}`); });
  if (totLuz) m.push(`${totLuz}x Ponto de iluminação (casquilho + abraçadeira)`);
  if (totFita) m.push(`1x Fita led ${led} ${totFita} metros`);

  [["simples", "Espelho simples"], ["duplos", "Espelho duplo"], ["triplos", "Espelho triplo"], ["quadrapulos", "Espelho quadrápulo"]].forEach(([k, label]) => {
    if (espTot[k]) m.push(`${espTot[k]}x ${label} ${ap}`.trim());
  });
  if (totObturador) m.push(`${totObturador}x Obscurador de tomada c/ tampa ${ap}`.trim());

  const conectores = (equipamentos.forno ? 1 : 0) + (equipamentos.placa ? 1 : 0);
  if (conectores) m.push(`${conectores}x Conector cerâmico 6MM 10A 3 ligações`);

  const cxAp = totTomadas + tvT + tvP + totInterr + totNet + (caixas.aparelhagemExtra || 0);
  if (cxAp) m.push(`${cxAp}x Caixa de aparelhagem redonda 69X64MM`);
  const numDivisoes = divisoes.reduce((a, d) => a + (d.n || 0), 0);
  const cxDeriv = numDivisoes + (caixas.derivacaoExtra || 0);
  if (cxDeriv) m.push(`${cxDeriv}x Caixa de derivação`);
  const cxAplique = totAplique + (caixas.apliqueExtra || 0);
  if (cxAplique) m.push(`${cxAplique}x Caixa de aplique`);
  m.push("1x 50 Parafusos 3.5X35");
  m.push(
    "1x Régua de junção 12 polos 25MM",
    "1x Régua de junção 12 polos 10MM",
    "1x Régua de junção 12 polos 6MM",
    "1x Régua de junção 12 polos 4MM",
    "1x 50 Parafusos 3.5X50"
  );
  if (totalPontos) {
    const wago = Math.ceil((totalPontos * 2) / 25) * 25;
    m.push(`${wago}x Wago conectores de patilha 2 condutores`, `${wago}x Wago conectores de patilha 3 condutores`);
  }

  const nomeCalha = ["Calha técnica", calhas.marca, calhas.medidas].filter(Boolean).join(" ");
  if (calhas.metros) m.push(`1x ${nomeCalha} – ${calhas.metros} metros`);
  ACESSORIOS_CALHA.forEach(([k, label]) => { if (calhas[k]) m.push(`${calhas[k]}x ${label}${calhas.medidas ? ` calha ${calhas.medidas}` : ""}`); });

  if (med || nomeQ) m.push(`1x Quadro elétrico ${nomeQ} ${quadro.tipo.toLowerCase()} ${med} (${quadro.instalacao.toLowerCase()})`.replace(/\s+/g, " ").trim());
  if (quadro.d10) m.push(`${quadro.d10}x Disjuntor 10A`);
  if (quadro.d16) m.push(`${quadro.d16}x Disjuntor 16A`);
  if (quadro.d20) m.push(`${quadro.d20}x Disjuntor 20A`);
  if (quadro.d32) m.push(`${quadro.d32}x Disjuntor 32A`);
  if (quadro.diferencial) m.push(`1x Interruptor diferencial ${quadro.diferencial}`);
  if (quadro.d10 + quadro.d16 + quadro.d20 + quadro.d32) m.push("1x Pente de barramento");
  if (quadro.campainha) m.push("1x Campainha + botão de campainha");
  if (quadro.videoporteiro) m.push(`1x Vídeo porteiro${nomeVp ? ` ${nomeVp}` : ""}${quadro.vpFuncoes.length ? ` (${quadro.vpFuncoes.join(", ")})` : ""}`);

  if (isd.ventaxOn && isd.ventaxQ) m.push(`${isd.ventaxQ}x Ventax`);
  if (isd.espelhoOn && isd.espelhoQ) m.push(`${isd.espelhoQ}x Espelho de lavatório`);
  if (isd.toalheiroOn && isd.toalheiroQ) m.push(`${isd.toalheiroQ}x Toalheiro elétrico`);

  const obs = (observacoes || "").trim();
  if (obs) {
    t.push(`Observações: ${obs}`);
    m.push(`Observações: ${obs}`);
  }

  return { trabalhos: t, materiais: m };
}

const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function toWordHtml(titulo, obra, itens) {
  const li = itens.map((i) => `<li style="margin:6px 0">${esc(i)}</li>`).join("");
  const data = obra.data ? obra.data.split("-").reverse().join("-") : "";
  return `<html><head><meta charset="utf-8"></head><body style="font-family:Calibri,Arial">
<p style="color:#666">${esc(obra.tecnico)}</p>
<h1 style="text-align:center">${esc(titulo)} ${esc(obra.nome)}</h1>
${obra.local ? `<p style="text-align:center">${esc(obra.local)}</p>` : ""}
<ul>${li}</ul><p style="text-align:right">${esc(data)}</p></body></html>`;
}

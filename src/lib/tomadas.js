// Critérios da calculadora de tomadas. São uma sugestão de partida, não um mínimo legal: ajuste-os à vontade.
//   base    = tomadas até à área "ate" (m²)
//   porCada = mais uma tomada por cada X m² acima dessa área (0 = nunca aumenta)
export const REGRAS_TOMADAS = {
  sala: { nome: "Sala", base: 5, ate: 15, porCada: 5 },
  quarto: { nome: "Quarto", base: 4, ate: 10, porCada: 5 },
  escritorio: { nome: "Escritório", base: 5, ate: 8, porCada: 4 },
  cozinha: { nome: "Cozinha", base: 6, ate: 8, porCada: 3 },
  is: { nome: "I.S.", base: 2, ate: 0, porCada: 0 },
  corredor: { nome: "Hall / Corredor", base: 1, ate: 5, porCada: 5 },
  despensa: { nome: "Despensa / Lavandaria", base: 2, ate: 4, porCada: 4 },
  garagem: { nome: "Garagem", base: 2, ate: 15, porCada: 10 },
  exterior: { nome: "Varanda / Exterior", base: 1, ate: 10, porCada: 10 },
};

// Máximo de tomadas em cada circuito, para estimar o número de circuitos.
export const TOMADAS_POR_CIRCUITO = 8;

export function tomadasDivisao(tipo, area) {
  const r = REGRAS_TOMADAS[tipo];
  const a = Number(area) || 0;
  const extra = r.porCada > 0 && a > r.ate ? Math.ceil((a - r.ate) / r.porCada) : 0;
  return r.base + extra;
}

export function calcularTomadas(linhas) {
  const divisoes = linhas.map((l) => {
    const cada = tomadasDivisao(l.tipo, l.area);
    return { ...l, cada, total: cada * (Number(l.quantidade) || 0) };
  });
  const total = divisoes.reduce((s, d) => s + d.total, 0);
  return { divisoes, total, circuitos: Math.ceil(total / TOMADAS_POR_CIRCUITO) };
}

import { TAXA_IVA } from "@/config";

export const ESTADOS = ["Rascunho", "Enviado", "Aceite", "Em execução", "Terminado", "Recusado"];

export const COR_ESTADO = {
  Rascunho: "bg-stone-200 text-stone-700",
  Enviado: "bg-blue-100 text-blue-800",
  Aceite: "bg-emerald-100 text-emerald-800",
  "Em execução": "bg-orange-100 text-orange-800",
  Terminado: "bg-stone-800 text-white",
  Recusado: "bg-red-100 text-red-800",
};

// Datas locais: toISOString() daria o dia anterior perto da meia-noite no verão.
export const dataLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const mostrarData = (d) => (d ? d.slice(0, 10).split("-").reverse().join("/") : "");
export const euros = (v) => (v == null ? "—" : v.toLocaleString("pt-PT", { style: "currency", currency: "EUR", useGrouping: "always" }).replace(/[\u00a0\u202f]/g, " "));
const centimos = (v) => Math.round(v * 100) / 100;

export const iva = (o) => (o.com_iva ? centimos((o.valor || 0) * TAXA_IVA) : 0);
export const total = (o) => centimos((o.valor || 0) + iva(o));
export const emDivida = (o) => Math.max(0, centimos(total(o) - (o.valor_pago || 0)));

const diasDesde = (d) => Math.round((new Date(`${dataLocal()}T12:00:00`) - new Date(`${d.slice(0, 10)}T12:00:00`)) / 86400000);
export const diasSemResposta = (o) => (o.estado === "Enviado" && o.data_envio ? diasDesde(o.data_envio) : null);

const soma = (lista, f) => centimos(lista.reduce((s, o) => s + f(o), 0));

export function indicadores(lista) {
  const de = (...estados) => lista.filter((o) => estados.includes(o.estado));
  const divida = de("Terminado", "Em execução").filter((o) => emDivida(o) > 0);
  const carteira = de("Aceite", "Em execução");
  const espera = de("Enviado");
  const comIva = de("Terminado").filter((o) => o.com_iva && (o.valor || 0) > 0 && (o.valor_pago || 0) >= o.valor);
  return {
    divida: { valor: soma(divida, emDivida), n: divida.length },
    carteira: { valor: soma(carteira, (o) => o.valor || 0), n: carteira.length },
    espera: { valor: soma(espera, (o) => o.valor || 0), n: espera.length },
    iva: { valor: soma(comIva, iva), n: comIva.length },
  };
}

// Campos a gravar quando muda o estado: guarda o dia do envio para se saber há quanto tempo espera resposta.
export const mudarEstado = (estado) => (estado === "Enviado" ? { estado, data_envio: dataLocal() } : { estado });

export const linkMapa = (local) => `https://waze.com/ul?q=${encodeURIComponent(local)}`;
export const linkTelefone = (t) => `tel:${t.replace(/[^\d+]/g, "")}`;
export const linkWhatsApp = (t, texto = "") => {
  let n = t.replace(/\D/g, "").replace(/^00/, "");
  if (n.length === 9) n = `351${n}`;
  return `https://wa.me/${n}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
};

// crypto.randomUUID não existe quando o telemóvel abre a app por http na rede local.
export const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

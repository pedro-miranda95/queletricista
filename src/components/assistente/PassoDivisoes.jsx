import { useState } from "react";
import { ChevronDown, Minus, Plus, Trash2 } from "lucide-react";
import { FOCOS, INTERRUTORES, novaDivisao } from "@/lib/electricGenerator";
import { TIPOLOGIAS } from "@/lib/assistente";
import { Cartao, Contador, Grupo, Texto } from "./Campos";

const SEM_TV = ["dispensa", "corredor", "hall", "is"];
const COM_NET = ["sala", "quarto", "escritorio"];
const ESPELHOS = [["simples", "Simples"], ["duplos", "Duplo"], ["triplos", "Triplo"], ["quadrapulos", "Quádruplo"]];
const livre = (d) => d.key === "outro" || d.key.startsWith("extra");
const soma = (o) => Object.values(o || {}).reduce((a, b) => a + (b || 0), 0);

function resumo(d) {
  const p = [
    [d.tomadas, "tomada", "tomadas"], [soma(d.interr), "interruptor", "interruptores"], [d.pontoLuz, "ponto de luz", "pontos de luz"],
    [soma(d.focos), "foco", "focos"], [(d.tvTerminal || 0) + (d.tvPassagem || 0), "TV", "TV"], [d.net, "internet", "internet"],
  ].filter(([n]) => n).map(([n, um, varios]) => `${n} ${n === 1 ? um : varios}`);
  return p.length ? p.join(" · ") : "Por preencher";
}

function Divisao({ d, aberta, abrir, mudar, remover, outras }) {
  const set = (patch) => mudar({ ...d, ...patch });
  const sub = (campo, k, v) => set({ [campo]: { ...d[campo], [k]: v } });
  const nome = d.nome || "Outra divisão";
  const copiar = (key) => {
    const o = outras.find((x) => x.key === key);
    if (o) mudar({ ...structuredClone(o), key: d.key, nome: d.nome, n: d.n });
  };

  return (
    <section id={`div-${d.key}`} className={`rounded-2xl border bg-white scroll-mt-32 ${aberta ? "border-stone-900" : "border-stone-200"}`}>
      <button type="button" aria-expanded={aberta} onClick={abrir} className="w-full min-h-16 flex items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="min-w-0">
          <span className="block font-bold text-stone-900">{nome}{d.n > 1 && <span className="ml-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs">{d.n}×</span>}</span>
          <span className="block text-sm text-stone-500 truncate">{resumo(d)}</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${aberta ? "rotate-180" : ""}`} />
      </button>

      {aberta && (
        <div className="px-4 pb-4 space-y-3">
          {d.n > 1 && <p className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-stone-700">Indique as quantidades de <strong>uma</strong> divisão. São multiplicadas por {d.n}.</p>}
          {livre(d) && <Texto label="Nome da divisão" value={d.nome} placeholder="Ex.: Marquise" onChange={(v) => set({ nome: v })} />}
          <div className="divide-y divide-stone-100">
            <Contador label="Tomadas" value={d.tomadas} onChange={(v) => set({ tomadas: v })} />
            <Contador label="Interruptor simples" value={d.interr.simples} onChange={(v) => sub("interr", "simples", v)} />
            <Contador label="Pontos de iluminação" value={d.pontoLuz} onChange={(v) => set({ pontoLuz: v })} />
            {!SEM_TV.includes(d.key) && <Contador label="Tomada TV terminal" value={d.tvTerminal} onChange={(v) => set({ tvTerminal: v })} />}
            {(COM_NET.includes(d.key) || livre(d)) && <Contador label="Tomada de internet" value={d.net} onChange={(v) => set({ net: v })} />}
          </div>
          <Grupo titulo="Outros interruptores" resumo={INTERRUTORES.filter(([k]) => k !== "simples" && d.interr[k]).map(([k, l]) => `${d.interr[k]} ${l.toLowerCase()}`).join(", ")}>
            {INTERRUTORES.filter(([k]) => k !== "simples").map(([k, l]) => <Contador key={k} label={l} value={d.interr[k]} onChange={(v) => sub("interr", k, v)} />)}
          </Grupo>
          <Grupo titulo="Focos e fita LED" resumo={[soma(d.focos) && `${soma(d.focos)} focos`, d.fitaLedMetros && `${d.fitaLedMetros} m de fita`].filter(Boolean).join(", ")}>
            {FOCOS.map(([k, l]) => <Contador key={k} label={`Focos ${l.toLowerCase()}`} value={d.focos[k]} onChange={(v) => sub("focos", k, v)} />)}
            <Contador label="Fita LED (metros)" value={d.fitaLedMetros} onChange={(v) => set({ fitaLedMetros: v })} />
          </Grupo>
          <Grupo titulo="Espelhos, aplique e outros" resumo={[soma(d.espelhos) && `${soma(d.espelhos)} espelhos`, d.aplique && `${d.aplique} aplique`].filter(Boolean).join(", ")}>
            {ESPELHOS.map(([k, l]) => <Contador key={k} label={`Espelho ${l.toLowerCase()}`} value={d.espelhos[k]} onChange={(v) => sub("espelhos", k, v)} />)}
            <Contador label="Caixa de aplique" value={d.aplique} onChange={(v) => set({ aplique: v })} />
            {!SEM_TV.includes(d.key) && <Contador label="Tomada TV passagem" value={d.tvPassagem} onChange={(v) => set({ tvPassagem: v })} />}
            {(d.key === "cozinha" || d.key === "is" || livre(d)) && <Contador label="Obscurador de tomada c/ tampa" value={d.obturador} onChange={(v) => set({ obturador: v })} />}
          </Grupo>
          <div className="flex flex-wrap items-center gap-2">
            {outras.length > 0 && (
              <select aria-label={`Copiar quantidades para ${nome}`} value="" onChange={(e) => copiar(e.target.value)} className="h-11 flex-1 min-w-44 rounded-xl border border-stone-300 bg-white px-3 text-stone-700">
                <option value="">Copiar quantidades de…</option>
                {outras.map((o) => <option key={o.key} value={o.key}>{o.nome || "Outra divisão"}</option>)}
              </select>
            )}
            <button type="button" onClick={remover} className="h-11 px-3 rounded-xl text-sm text-red-700 inline-flex items-center gap-1.5"><Trash2 className="h-4 w-4" />Retirar</button>
          </div>
        </div>
      )}
    </section>
  );
}

export default function PassoDivisoes({ a, setA }) {
  const [aberta, setAberta] = useState(null);
  const upd = (key, patch) => setA((s) => ({ ...s, divisoes: s.divisoes.map((d) => (d.key === key ? { ...d, ...patch } : d)) }));
  const escolhidas = a.divisoes.filter((d) => d.n > 0);
  const aplicar = (t) => setA((s) => ({ ...s, divisoes: s.divisoes.map((d) => (livre(d) ? d : { ...d, n: TIPOLOGIAS[t][d.key] || 0 })) }));
  const atual = Object.keys(TIPOLOGIAS).find((t) => a.divisoes.every((d) => livre(d) || (d.n || 0) === (TIPOLOGIAS[t][d.key] || 0)));
  const juntar = () => {
    const key = `extra_${Date.now()}`;
    setA((s) => ({ ...s, divisoes: [...s.divisoes, novaDivisao(key, "")] }));
    setAberta(key);
  };

  return (
    <div className="space-y-4">
      <Cartao titulo="Que divisões tem a obra?" ajuda="Comece pela tipologia e acerte depois.">
        <div className="grid grid-cols-5 gap-2">
          {Object.keys(TIPOLOGIAS).map((t) => (
            <button key={t} type="button" aria-pressed={atual === t} onClick={() => aplicar(t)} className={`h-12 rounded-xl border text-lg font-bold ${atual === t ? "bg-stone-900 border-stone-900 text-amber-500" : "bg-white border-stone-300 text-stone-800"}`}>{t}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {a.divisoes.filter((d) => !d.key.startsWith("extra")).map((d) => (d.n > 0 ? (
            <div key={d.key} className="flex items-center justify-between rounded-xl bg-amber-500 text-stone-900">
              <button type="button" aria-label={`Menos ${d.nome}`} onClick={() => upd(d.key, { n: d.n - 1 })} className="h-12 w-10 shrink-0 flex items-center justify-center"><Minus className="h-4 w-4" /></button>
              <span className="text-sm font-bold text-center leading-tight">{d.nome || "Outro"} {d.n > 1 && `× ${d.n}`}</span>
              <button type="button" aria-label={`Mais ${d.nome}`} onClick={() => upd(d.key, { n: d.n + 1 })} className="h-12 w-10 shrink-0 flex items-center justify-center"><Plus className="h-4 w-4" /></button>
            </div>
          ) : (
            <button key={d.key} type="button" onClick={() => upd(d.key, { n: 1 })} className="h-12 rounded-xl border border-stone-300 bg-white text-sm text-stone-700">{d.nome || "Outro"}</button>
          )))}
        </div>
        <button type="button" onClick={juntar} className="h-11 text-sm font-semibold text-stone-800 inline-flex items-center gap-1.5"><Plus className="h-4 w-4" />Outra divisão com nome</button>
      </Cartao>

      {escolhidas.length > 0 && <p className="px-1 text-sm text-stone-600">Toque em cada divisão para indicar tomadas, interruptores e luzes.</p>}
      {escolhidas.map((d) => (
        <Divisao
          key={d.key} d={d} aberta={aberta === d.key}
          abrir={() => setAberta(aberta === d.key ? null : d.key)}
          mudar={(nova) => upd(d.key, nova)}
          remover={() => { setAberta(null); setA((s) => ({ ...s, divisoes: d.key.startsWith("extra") ? s.divisoes.filter((x) => x.key !== d.key) : s.divisoes.map((x) => (x.key === d.key ? { ...x, n: 0 } : x)) })); }}
          outras={escolhidas.filter((x) => x.key !== d.key && resumo(x) !== "Por preencher")}
        />
      ))}
    </div>
  );
}

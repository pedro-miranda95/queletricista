import { Plus, Trash2 } from "lucide-react";
import { EQUIPAMENTOS, IS_INTERR } from "@/lib/electricGenerator";
import { Cartao, Contador, Escolha, Opcoes } from "./Campos";

export function ListaTextos({ itens, onChange, placeholder, adicionar }) {
  return (
    <div className="space-y-2">
      {itens.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input aria-label={placeholder} placeholder={placeholder} value={v} onChange={(e) => onChange(itens.map((x, j) => (j === i ? e.target.value : x)))} className="h-12 flex-1 min-w-0 rounded-xl border border-stone-300 px-3.5" />
          <button type="button" aria-label="Remover" onClick={() => onChange(itens.filter((_, j) => j !== i))} className="h-12 w-12 flex items-center justify-center text-stone-500"><Trash2 className="h-5 w-5" /></button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...itens, ""])} className="h-11 text-sm font-semibold inline-flex items-center gap-1.5"><Plus className="h-4 w-4" />{adicionar}</button>
    </div>
  );
}

export default function PassoCozinha({ a, setA }) {
  const setEq = (k, v) => setA((s) => ({ ...s, equipamentos: { ...s.equipamentos, [k]: v }, ...(k === "outro" ? { equipOutros: v ? (s.equipOutros?.length ? s.equipOutros : [""]) : [] } : {}) }));
  // Uma quantidade acima de zero liga o item: não é preciso marcar também uma caixa.
  const setIS = (on, q, v) => setA((s) => ({ ...s, is: { ...s.is, [on]: v > 0, [q]: v } }));
  const qtd = (on, q) => (a.is[on] ? a.is[q] : 0);
  return (
    <div className="space-y-4">
      <Cartao titulo="Equipamentos da cozinha">
        <div className="grid sm:grid-cols-2 gap-2">
          {EQUIPAMENTOS.map((e) => <Escolha key={e.key} label={e.nome} checked={!!a.equipamentos[e.key]} onChange={(v) => setEq(e.key, v)} />)}
        </div>
        {a.equipamentos.outro && <ListaTextos itens={a.equipOutros || []} onChange={(v) => setA((s) => ({ ...s, equipOutros: v }))} placeholder="Nome do equipamento" adicionar="Outro equipamento" />}
      </Cartao>
      <Cartao titulo="Instalação sanitária">
        <div className="divide-y divide-stone-100">
          <Contador label="Ventax" value={qtd("ventaxOn", "ventaxQ")} onChange={(v) => setIS("ventaxOn", "ventaxQ", v)} />
          <Contador label="Espelho de lavatório" value={qtd("espelhoOn", "espelhoQ")} onChange={(v) => setIS("espelhoOn", "espelhoQ", v)} />
          <Contador label="Toalheiro elétrico" value={qtd("toalheiroOn", "toalheiroQ")} onChange={(v) => setIS("toalheiroOn", "toalheiroQ", v)} />
        </div>
        <Opcoes label="Interruptor da I.S." options={["Nenhum", ...IS_INTERR]} value={a.is.interrTipo || "Nenhum"} onChange={(v) => setA((s) => ({ ...s, is: { ...s.is, interrTipo: v === "Nenhum" ? "" : v } }))} />
      </Cartao>
    </div>
  );
}

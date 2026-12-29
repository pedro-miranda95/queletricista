import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { REGRAS_TOMADAS, TOMADAS_POR_CIRCUITO, calcularTomadas } from "@/lib/tomadas";

const INICIAL = [
  { id: 1, tipo: "sala", area: "20", quantidade: "1" },
  { id: 2, tipo: "quarto", area: "12", quantidade: "2" },
  { id: 3, tipo: "cozinha", area: "10", quantidade: "1" },
];

export default function CalcTomadas({ tool }) {
  const [linhas, setLinhas] = useState(INICIAL);
  const { divisoes, total, circuitos } = calcularTomadas(linhas);
  const mudar = (id, campo, valor) => setLinhas((ls) => ls.map((l) => (l.id === id ? { ...l, [campo]: valor } : l)));
  const juntar = () => setLinhas((ls) => [...ls, { id: Math.max(0, ...ls.map((l) => l.id)) + 1, tipo: "quarto", area: "10", quantidade: "1" }]);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-4 sm:p-6 space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-stone-900">{tool.titulo}</h3>
        <p className="text-sm text-stone-500">{tool.descricao}</p>
      </div>

      <div className="space-y-3">
        {divisoes.map((d) => (
          <div key={d.id} className="grid grid-cols-2 sm:grid-cols-[1fr_7rem_7rem_7rem_2.25rem] gap-3 items-end rounded-xl bg-stone-50 border border-stone-200 p-3">
            <label className="col-span-2 sm:col-span-1 text-xs text-stone-600 space-y-1">
              <span>Divisão</span>
              <select value={d.tipo} onChange={(e) => mudar(d.id, "tipo", e.target.value)} className="block w-full h-9 rounded-md border border-input bg-white px-2 text-sm text-stone-900">
                {Object.entries(REGRAS_TOMADAS).map(([k, r]) => <option key={k} value={k}>{r.nome}</option>)}
              </select>
            </label>
            <label className="text-xs text-stone-600 space-y-1">
              <span>Área (m²)</span>
              <Input type="number" min="0" step="0.5" className="bg-white" value={d.area} onChange={(e) => mudar(d.id, "area", e.target.value)} />
            </label>
            <label className="text-xs text-stone-600 space-y-1">
              <span>Quantas</span>
              <Input type="number" min="0" step="1" className="bg-white" value={d.quantidade} onChange={(e) => mudar(d.id, "quantidade", e.target.value)} />
            </label>
            <div className="text-sm text-stone-900">
              <span className="block text-xs text-stone-600">Tomadas</span>
              <strong className="text-lg">{d.total}</strong>
              {Number(d.quantidade) > 1 && <span className="text-xs text-stone-500"> ({d.cada} cada)</span>}
            </div>
            <Button type="button" variant="ghost" size="icon" aria-label="Remover divisão" onClick={() => setLinhas((ls) => ls.filter((l) => l.id !== d.id))}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" onClick={juntar}><Plus className="h-4 w-4 mr-1" />Adicionar divisão</Button>
      </div>

      <div className="flex flex-wrap gap-8 rounded-xl bg-stone-900 text-white p-4">
        <p><span className="block text-xs text-stone-300">Total de tomadas</span><strong className="text-2xl text-amber-400">{total}</strong></p>
        <p><span className="block text-xs text-stone-300">Circuitos de tomadas (estimativa)</span><strong className="text-2xl text-amber-400">{circuitos}</strong></p>
      </div>
      <p className="text-xs text-stone-500">
        Sugestão de conforto, não um mínimo legal. Os circuitos contam até {TOMADAS_POR_CIRCUITO} tomadas cada e não incluem os circuitos próprios de máquinas, forno ou placa. Confirme sempre em projeto.
      </p>
    </div>
  );
}

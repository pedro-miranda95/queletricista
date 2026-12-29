import { ACESSORIOS_CALHA } from "@/lib/electricGenerator";
import { Cartao, Contador, Escolha, Grupo, Numero, Texto } from "./Campos";
import { ListaTextos } from "./PassoCozinha";

const OPCOES = [
  ["marcarRocos", "Marcação de roços"], ["removerAparelhagem", "Remover aparelhagem existente"],
  ["etiquetar", "Etiquetagem do quadro"], ["ligarFornoPlaca", "Ligação do forno e placa"],
];

export default function PassoAcabamentos({ a, setA }) {
  const c = a.calhas;
  const setC = (patch) => setA((s) => ({ ...s, calhas: { ...s.calhas, ...patch } }));
  const caixa = (k) => ({ value: a.caixas[k], onChange: (v) => setA((s) => ({ ...s, caixas: { ...s.caixas, [k]: v } })) });
  return (
    <div className="space-y-4">
      <Cartao titulo="Trabalhos a incluir">
        <div className="grid sm:grid-cols-2 gap-2">
          {OPCOES.map(([k, l]) => <Escolha key={k} label={l} checked={a.opcoes[k]} onChange={(v) => setA((s) => ({ ...s, opcoes: { ...s.opcoes, [k]: v } }))} />)}
        </div>
        <Contador label="Candeeiros a instalar" value={a.candeeiros} onChange={(v) => setA((s) => ({ ...s, candeeiros: v }))} />
        <ListaTextos itens={a.trabalhosExtra || []} onChange={(v) => setA((s) => ({ ...s, trabalhosExtra: v }))} placeholder="Ex.: Tomada exterior" adicionar="Acrescentar trabalho" />
      </Cartao>
      <Grupo titulo="Calhas" resumo={c.metros ? `${c.metros} m ${c.marca} ${c.medidas}` : "Opcional"} aberto={!!c.metros}>
        <Numero label="Metros de calha" value={c.metros || null} sufixo="m" onChange={(v) => setC({ metros: v || 0 })} />
        <div className="grid grid-cols-2 gap-3">
          <Texto label="Marca" value={c.marca} placeholder="Ex.: Efapel" onChange={(v) => setC({ marca: v })} />
          <Texto label="Medidas" value={c.medidas} placeholder="Ex.: 32x12.5" onChange={(v) => setC({ medidas: v })} />
        </div>
        {ACESSORIOS_CALHA.map(([k, l]) => <Contador key={k} label={l} value={c[k]} onChange={(v) => setC({ [k]: v })} />)}
      </Grupo>
      <Grupo titulo="Caixas adicionais" resumo="As necessárias já são calculadas">
        <Contador label="Caixas de derivação a mais" {...caixa("derivacaoExtra")} />
        <Contador label="Caixas de aparelhagem a mais" {...caixa("aparelhagemExtra")} />
        <Contador label="Caixas de aplique a mais" {...caixa("apliqueExtra")} />
      </Grupo>
      <Cartao titulo="Observações" ajuda="Aparecem nos documentos do cliente.">
        <textarea aria-label="Observações" rows={4} value={a.observacoes} onChange={(e) => setA((s) => ({ ...s, observacoes: e.target.value }))} className="w-full rounded-xl border border-stone-300 p-3.5" />
      </Cartao>
    </div>
  );
}

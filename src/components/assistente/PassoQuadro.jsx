import { INSTALACAO, LED_CORES, VP_FUNCOES } from "@/lib/electricGenerator";
import { Cartao, Contador, Escolha, Grupo, Opcoes, OpcoesOuTexto, Texto } from "./Campos";

const MARCAS = ["Efapel", "Legrand", "Schneider", "JUNG", "Gewiss"];
const MODELOS = ["Logus 90", "Logus 45", "Siza", "Quadro 45", "Valena Life"];
const CORES = ["Branco", "Preto", "Inox", "Antracite", "Creme"];

export default function PassoQuadro({ a, setA }) {
  const q = a.quadro;
  const setQ = (patch) => setA((s) => ({ ...s, quadro: { ...s.quadro, ...patch } }));
  const setAp = (patch) => setA((s) => ({ ...s, aparelhagem: { ...s.aparelhagem, ...patch } }));
  const ap = a.aparelhagem;
  return (
    <div className="space-y-4">
      <Cartao titulo="Quadro elétrico">
        <div className="divide-y divide-stone-100">
          {["10", "16", "20", "32"].map((n) => <Contador key={n} label={`Disjuntor ${n}A`} value={q[`d${n}`]} onChange={(v) => setQ({ [`d${n}`]: v })} />)}
        </div>
        <Texto label="Interruptor diferencial" value={q.diferencial} placeholder="Ex.: 2P 30MA AC Hager 40A" onChange={(v) => setQ({ diferencial: v })} />
        <Opcoes label="Tipo" options={["Monofásico", "Trifásico"]} value={q.tipo} onChange={(v) => setQ({ tipo: v })} />
        <Opcoes label="Tem terra?" options={["Sim", "Não"]} value={q.terra} onChange={(v) => setQ({ terra: v })} />
        <Opcoes label="Instalação" options={INSTALACAO} value={q.instalacao} onChange={(v) => setQ({ instalacao: v })} />
      </Cartao>
      <Grupo titulo="Marca e medidas do quadro" resumo={[q.marcaQuadro, q.modeloQuadro, q.largura && q.altura && `${q.largura}x${q.altura} cm`].filter(Boolean).join(" ") || "Opcional"}>
        <div className="grid grid-cols-2 gap-3">
          <Texto label="Marca" value={q.marcaQuadro} placeholder="Ex.: Hager" onChange={(v) => setQ({ marcaQuadro: v })} />
          <Texto label="Modelo" value={q.modeloQuadro} placeholder="Ex.: Volta" onChange={(v) => setQ({ modeloQuadro: v })} />
          <Texto label="Largura (cm)" inputMode="decimal" value={q.largura} onChange={(v) => setQ({ largura: v })} />
          <Texto label="Altura (cm)" inputMode="decimal" value={q.altura} onChange={(v) => setQ({ altura: v })} />
        </div>
      </Grupo>
      <Grupo titulo="Aparelhagem" resumo={[ap.marca, ap.modelo, ap.cor].filter(Boolean).join(" · ")}>
        <OpcoesOuTexto label="Marca" options={MARCAS} value={ap.marca} placeholder="Escreva a marca" onChange={(v) => setAp({ marca: v })} />
        <OpcoesOuTexto label="Modelo" options={MODELOS} value={ap.modelo} placeholder="Escreva o modelo" onChange={(v) => setAp({ modelo: v })} />
        <OpcoesOuTexto label="Cor" options={CORES} value={ap.cor} placeholder="Escreva a cor" onChange={(v) => setAp({ cor: v })} />
      </Grupo>
      <Grupo titulo="Cor dos LED" resumo={a.led}>
        <Opcoes options={LED_CORES} value={a.led} onChange={(v) => setA((s) => ({ ...s, led: v }))} />
      </Grupo>
      <Cartao titulo="Campainha e vídeo porteiro">
        <Escolha label="Campainha" checked={q.campainha} onChange={(v) => setQ({ campainha: v })} />
        <Escolha label="Vídeo porteiro" checked={q.videoporteiro} onChange={(v) => setQ({ videoporteiro: v })} />
        {q.videoporteiro && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Texto label="Marca" value={q.vpMarca} placeholder="Ex.: Comelit" onChange={(v) => setQ({ vpMarca: v })} />
              <Texto label="Modelo" value={q.vpModelo} onChange={(v) => setQ({ vpModelo: v })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {VP_FUNCOES.map((f) => <Escolha key={f} label={f} checked={q.vpFuncoes.includes(f)} onChange={(v) => setQ({ vpFuncoes: v ? [...q.vpFuncoes, f] : q.vpFuncoes.filter((x) => x !== f) })} />)}
            </div>
          </>
        )}
      </Cartao>
    </div>
  );
}

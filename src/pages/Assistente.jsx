import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CloudOff, Loader2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import PassoAcabamentos from "@/components/assistente/PassoAcabamentos";
import PassoCabos from "@/components/assistente/PassoCabos";
import PassoCliente from "@/components/assistente/PassoCliente";
import PassoCozinha from "@/components/assistente/PassoCozinha";
import PassoDivisoes from "@/components/assistente/PassoDivisoes";
import PassoPreco from "@/components/assistente/PassoPreco";
import PassoQuadro from "@/components/assistente/PassoQuadro";
import { useOrcamento } from "@/lib/useOrcamento";

const PASSOS = [
  ["Cliente", PassoCliente], ["Divisões", PassoDivisoes], ["Cozinha e I.S.", PassoCozinha], ["Quadro", PassoQuadro],
  ["Cabos", PassoCabos], ["Acabamentos", PassoAcabamentos], ["Preço e envio", PassoPreco],
];
const ULTIMO = PASSOS.length - 1;

function Gravacao({ estado, mensagem }) {
  if (estado === "a-gravar" || estado === "espera") return <span className="inline-flex items-center gap-1.5 text-stone-300"><Loader2 className="h-4 w-4 animate-spin" />A gravar</span>;
  if (estado === "falhou") return <span title={mensagem} className="inline-flex items-center gap-1.5 text-orange-300"><CloudOff className="h-4 w-4" />Só no aparelho</span>;
  if (estado === "sem-nome") return <span className="text-orange-300">Falta o nome</span>;
  return <span className="inline-flex items-center gap-1.5 text-stone-300"><Check className="h-4 w-4" />Gravado</span>;
}

export default function Assistente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dados, erro, gravacao, alterar, gravar, recomecar, recuperado } = useOrcamento(id);
  const [passo, setPasso] = useState(0);
  const barra = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const b = barra.current?.children[passo];
    if (b) barra.current.scrollTo({ left: b.offsetLeft - 16, behavior: "smooth" });
  }, [passo]);

  if (erro) return <div className="min-h-dvh flex flex-col items-center justify-center gap-4 p-6 text-center"><p>{erro}</p><Link to="/" className="underline">Voltar ao painel</Link></div>;
  if (!dados) return <div className="min-h-dvh flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-stone-400" /></div>;

  const ir = (n) => {
    if (n > 0 && !dados.nome.trim()) {
      setPasso(0);
      toast.error("Indique primeiro o nome do cliente.");
      return;
    }
    setPasso(n);
    gravar();
  };
  const setA = (f) => alterar((o) => ({ assistente: f(o.assistente) }));
  const Passo = PASSOS[passo][1];

  return (
    <div className="min-h-dvh bg-stone-100 pb-28">
      <header className="sticky top-0 z-20 bg-stone-900 text-white pt-[env(safe-area-inset-top)]">
        <div className="max-w-2xl mx-auto px-2 h-14 flex items-center gap-1">
          <button type="button" aria-label="Voltar ao painel" onClick={() => navigate("/")} className="h-11 w-11 flex items-center justify-center"><ArrowLeft className="h-5 w-5" /></button>
          <div className="flex-1 min-w-0">
            <p className="font-bold truncate leading-tight">{dados.nome || "Novo orçamento"}</p>
            {dados.numero && <p className="text-xs text-stone-400">{dados.numero}</p>}
          </div>
          <div className="text-xs pr-2 shrink-0" aria-live="polite"><Gravacao {...gravacao} /></div>
        </div>
        <nav ref={barra} aria-label="Passos" className="sem-barra relative max-w-2xl mx-auto flex gap-1.5 overflow-x-auto px-4 pb-2.5">
          {PASSOS.map(([nome], i) => (
            <button key={nome} type="button" aria-current={i === passo ? "step" : undefined} onClick={() => ir(i)} className={`h-10 px-3.5 rounded-full text-sm whitespace-nowrap ${i === passo ? "bg-amber-500 text-stone-900 font-bold" : i < passo ? "bg-stone-700 text-white" : "bg-stone-800 text-stone-400"}`}>{i + 1}. {nome}</button>
          ))}
        </nav>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        {recuperado && passo === 0 && (
          <div className="rounded-2xl bg-amber-50 border border-amber-600 p-4 text-sm flex flex-wrap items-center justify-between gap-3">
            <span>Recuperámos o orçamento que ficou por gravar.</span>
            <button type="button" onClick={recomecar} className="h-11 px-4 rounded-xl border border-stone-900 font-semibold">Começar de novo</button>
          </div>
        )}
        <h1 className="text-2xl font-bold text-stone-900">{PASSOS[passo][0]}</h1>
        <Passo dados={dados} alterar={alterar} gravar={gravar} a={dados.assistente} setA={setA} />
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-stone-200 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-2xl mx-auto px-4 py-3 flex gap-3">
          {passo > 0 && <button type="button" onClick={() => ir(passo - 1)} className="h-12 px-5 rounded-xl border border-stone-300 font-semibold">Anterior</button>}
          {passo < ULTIMO
            ? <button type="button" onClick={() => ir(passo + 1)} className="h-12 flex-1 rounded-xl bg-stone-900 text-white font-bold inline-flex items-center justify-center gap-2">{PASSOS[passo + 1][0]}<ArrowRight className="h-5 w-5" /></button>
            : <button type="button" onClick={() => navigate("/")} className="h-12 flex-1 rounded-xl bg-stone-900 text-white font-bold">Concluir</button>}
        </div>
      </footer>
    </div>
  );
}

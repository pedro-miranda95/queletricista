import { ArrowLeft } from "lucide-react";
import { Link, NavLink, useParams } from "react-router-dom";
import CalcEmbed from "@/components/calculos/CalcEmbed";
import CalcTomadas from "@/components/calculos/CalcTomadas";
import { CALC_TOOLS, getCalcTool } from "@/lib/calculos";

export default function Calculos() {
  const { slug = "tomadas" } = useParams();
  const tool = getCalcTool(slug);
  return (
    <div className="min-h-dvh bg-stone-100 pb-10">
      <header className="bg-stone-900 text-white">
        <div className="max-w-6xl mx-auto px-2 h-14 flex items-center gap-1">
          <Link to="/" aria-label="Voltar ao painel" className="h-11 w-11 flex items-center justify-center"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="font-bold">Cálculos</h1>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-5 space-y-4">
        <nav className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {CALC_TOOLS.map((t) => (
            <NavLink key={t.slug} to={`/calculos/${t.slug}`} className={`min-h-11 px-2 rounded-xl border text-sm flex items-center justify-center text-center ${t.slug === slug ? "bg-stone-900 border-stone-900 text-amber-500 font-bold" : "bg-white border-stone-300 text-stone-700"}`}>{t.curto}</NavLink>
          ))}
        </nav>
        {!tool ? <p>Calculadora não encontrada.</p> : tool.propria ? <CalcTomadas tool={tool} /> : <CalcEmbed key={slug} tool={tool} />}
      </main>
    </div>
  );
}

import { useState } from "react";
import { FileText, Loader2, Plus, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { enviarFicheiro } from "@/api/dados";
import { Escolha, Numero, Texto } from "@/components/assistente/Campos";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ESTADOS, dataLocal, emDivida, euros, mudarEstado, total } from "@/lib/orcamentos";

const VAZIO = {
  nome: "", telefone: "", email: "", local: "", data_orcamento: "", valor: null, valor_pago: 0, com_iva: false, estado: "Enviado",
  dias_previstos: null, datas_obra: [], ficheiro_material: "", ficheiro_trabalho: "", notas: "",
};

const nomeFicheiro = (url) => {
  try {
    return decodeURIComponent(url.split("/").pop().split("?")[0]);
  } catch {
    return "Ficheiro";
  }
};

function Ficheiro({ label, value, onChange }) {
  const [aEnviar, setAEnviar] = useState(false);
  const enviar = async (file) => {
    setAEnviar(true);
    try {
      onChange((await enviarFicheiro(file)).file_url);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setAEnviar(false);
    }
  };
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium text-stone-700">{label}</p>
      {value ? (
        <div className="flex items-center gap-2 rounded-xl border border-stone-300 pl-3.5 h-12">
          <FileText className="h-4 w-4 shrink-0 text-stone-500" />
          <a href={value} target="_blank" rel="noopener noreferrer" className="flex-1 truncate text-sm underline">{nomeFicheiro(value)}</a>
          <button type="button" aria-label={`Retirar ${label}`} onClick={() => onChange("")} className="h-11 w-11 flex items-center justify-center text-stone-500"><X className="h-4 w-4" /></button>
        </div>
      ) : (
        <label className="h-12 rounded-xl border border-dashed border-stone-400 flex items-center justify-center gap-2 text-sm text-stone-600 cursor-pointer">
          {aEnviar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{aEnviar ? "A enviar" : "Escolher ficheiro"}
          <input type="file" className="sr-only" disabled={aEnviar} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) enviar(f); }} />
        </label>
      )}
    </div>
  );
}

// Dados da obra e pagamentos. Sem "orcamento", cria um registo sem passar pelo assistente.
export default function Detalhe({ orcamento, fechar, guardar, aGuardar }) {
  const [f, setF] = useState(() => ({ ...VAZIO, ...(orcamento || { data_orcamento: dataLocal() }) }));
  const set = (campo) => (v) => setF((x) => ({ ...x, [campo]: v }));
  const submeter = (e) => {
    e.preventDefault();
    if (!f.nome.trim()) return toast.error("Falta o nome.");
    const dados = Object.fromEntries(Object.keys(VAZIO).map((k) => [k, f[k]]));
    dados.datas_obra = [...new Set(f.datas_obra.filter(Boolean))].sort();
    dados.valor_pago = f.valor_pago || 0;
    if (f.estado !== orcamento?.estado) Object.assign(dados, mudarEstado(f.estado));
    guardar(dados);
  };
  return (
    <Dialog open onOpenChange={(v) => !v && fechar()}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className="max-w-xl w-[calc(100%-1rem)] max-h-[94dvh] overflow-y-auto rounded-2xl p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>{orcamento ? `Obra ${orcamento.numero}` : "Registo rápido"}</DialogTitle>
          <DialogDescription>{orcamento ? "Estado, pagamentos, datas e ficheiros." : "Para obras que não precisam do assistente."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submeter} className="space-y-4">
          <Texto label="Nome *" value={f.nome} onChange={set("nome")} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Texto label="Telemóvel" type="tel" value={f.telefone} onChange={set("telefone")} />
            <Texto label="E-mail" type="email" value={f.email} onChange={set("email")} />
          </div>
          <Texto label="Morada" value={f.local} onChange={set("local")} />
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5 block">
              <span className="block text-sm font-medium text-stone-700">Estado</span>
              <select value={f.estado} onChange={(e) => set("estado")(e.target.value)} className="w-full h-12 rounded-xl border border-stone-300 bg-white px-3">{ESTADOS.map((e) => <option key={e}>{e}</option>)}</select>
            </label>
            <Texto label="Data" type="date" value={f.data_orcamento} onChange={set("data_orcamento")} />
          </div>
          <div className="rounded-2xl bg-stone-100 p-3.5 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Numero label="Valor sem IVA" sufixo="€" value={f.valor} onChange={set("valor")} />
              <Numero label="Já pago" sufixo="€" value={f.valor_pago || null} placeholder="0" onChange={set("valor_pago")} />
            </div>
            <Escolha label="Somar IVA (23%)" checked={!!f.com_iva} onChange={set("com_iva")} />
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm">Total <strong>{euros(total(f))}</strong><br />Falta pagar <strong>{euros(emDivida(f))}</strong></p>
              {emDivida(f) > 0 && <button type="button" onClick={() => set("valor_pago")(total(f))} className="h-11 px-4 rounded-xl border border-stone-900 text-sm font-semibold">Pago na totalidade</button>}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-stone-700">Dias em obra</p>
            {f.datas_obra.map((d, i) => (
              <div key={i} className="flex gap-2">
                <input type="date" aria-label={`Dia em obra ${i + 1}`} value={d} onChange={(e) => set("datas_obra")(f.datas_obra.map((x, j) => (j === i ? e.target.value : x)))} className="h-12 flex-1 min-w-0 rounded-xl border border-stone-300 bg-white px-3.5" />
                <button type="button" aria-label="Retirar dia" onClick={() => set("datas_obra")(f.datas_obra.filter((_, j) => j !== i))} className="h-12 w-11 flex items-center justify-center text-stone-500"><X className="h-4 w-4" /></button>
              </div>
            ))}
            <div className="flex items-end justify-between gap-3">
              <button type="button" onClick={() => set("datas_obra")([...f.datas_obra, dataLocal()])} className="h-11 text-sm font-semibold inline-flex items-center gap-1.5"><Plus className="h-4 w-4" />Marcar dia</button>
              <div className="w-32"><Numero label="Dias previstos" value={f.dias_previstos} onChange={set("dias_previstos")} /></div>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Ficheiro label="Ficheiro de material" value={f.ficheiro_material} onChange={set("ficheiro_material")} />
            <Ficheiro label="Ficheiro de trabalho" value={f.ficheiro_trabalho} onChange={set("ficheiro_trabalho")} />
          </div>
          <label className="block space-y-1.5">
            <span className="block text-sm font-medium text-stone-700">Notas internas</span>
            <textarea rows={3} value={f.notas} onChange={(e) => set("notas")(e.target.value)} className="w-full rounded-xl border border-stone-300 p-3.5" />
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={fechar} className="h-12 px-5 rounded-xl border border-stone-300 font-semibold">Cancelar</button>
            <button type="submit" disabled={aGuardar} className="h-12 flex-1 rounded-xl bg-stone-900 text-white font-bold disabled:opacity-60">{aGuardar ? "A guardar" : "Guardar"}</button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

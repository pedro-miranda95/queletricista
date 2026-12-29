import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FileDown, Loader2, MessageCircle, Plus, Printer, RefreshCw, Send, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Orcamentos } from "@/api/dados";
import { EMPRESA, TAXA_IVA } from "@/config";
import { documentos } from "@/lib/assistente";
import { downloadPdf, downloadWord, printDoc } from "@/lib/docExport";
import { criarPdf, nomePdf, partilhar } from "@/lib/orcamentoPdf";
import { euros, iva, linkWhatsApp, mudarEstado, total } from "@/lib/orcamentos";
import { Cartao, Escolha, Grupo, Numero } from "./Campos";

function Lista({ titulo, nome, docs, mudar }) {
  const itens = docs[nome];
  const acao = "h-11 px-3 rounded-xl border border-stone-300 text-sm font-medium inline-flex items-center gap-1.5";
  return (
    <Grupo titulo={titulo} resumo={`${itens.length} ${itens.length === 1 ? "linha" : "linhas"}`}>
      <ul className="space-y-1.5">
        {itens.map((v, i) => (
          <li key={i} className="flex items-start gap-1">
            <textarea aria-label={`${titulo}, linha ${i + 1}`} rows={Math.max(1, Math.ceil(v.length / 38))} value={v} onChange={(e) => mudar(itens.map((x, j) => (j === i ? e.target.value : x)))} className="flex-1 min-w-0 rounded-lg border border-stone-200 px-3 py-2 text-[15px] leading-snug resize-none" />
            <button type="button" aria-label="Remover linha" onClick={() => mudar(itens.filter((_, j) => j !== i))} className="h-11 w-10 shrink-0 flex items-center justify-center text-stone-400"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => mudar([...itens, ""])} className="h-11 text-sm font-semibold inline-flex items-center gap-1.5"><Plus className="h-4 w-4" />Acrescentar linha</button>
      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" className={acao} onClick={() => downloadPdf(titulo, docs.obra, itens)}><FileDown className="h-4 w-4" />PDF</button>
        <button type="button" className={acao} onClick={() => downloadWord(titulo, docs.obra, itens)}><FileDown className="h-4 w-4" />Word</button>
        <button type="button" className={acao} onClick={() => printDoc(titulo, docs.obra, itens)}><Printer className="h-4 w-4" />Imprimir</button>
      </div>
    </Grupo>
  );
}

export default function PassoPreco({ dados, alterar, gravar }) {
  const docs = documentos(dados);
  const [comMaterial, setComMaterial] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const queryClient = useQueryClient();
  const mudarLista = (nome) => (itens) => alterar((o) => {
    const d = documentos(o);
    return { edicoes: { trabalhos: d.trabalhos, materiais: d.materiais, origem: o.edicoes?.origem ?? JSON.stringify(d.gerado), [nome]: itens } };
  });

  const pronto = () => {
    if (!dados.nome.trim()) return toast.error("Falta o nome do cliente, no primeiro passo.");
    if (!dados.valor) return toast.error("Falta indicar o valor.");
    return true;
  };
  const enviarPdf = async () => {
    if (pronto() !== true) return;
    setOcupado(true);
    try {
      const r = await partilhar(await criarPdf(dados, docs, comMaterial), nomePdf(dados));
      if (r === "descarregado") toast.success("PDF descarregado");
    } catch {
      toast.error("Não foi possível criar o PDF.");
    } finally {
      setOcupado(false);
    }
  };
  const marcarEnviado = async () => {
    if (pronto() !== true) return;
    setOcupado(true);
    try {
      if (!(await gravar())) throw new Error("O orçamento ainda não foi gravado. Tente quando tiver ligação.");
      await Orcamentos.alterar(dados.id, mudarEstado("Enviado"));
      alterar({ estado: "Enviado" });
      queryClient.invalidateQueries({ queryKey: ["orcamentos"] });
      toast.success("Marcado como enviado");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setOcupado(false);
    }
  };
  const mensagem = `Olá! Segue o orçamento ${dados.numero || ""} da ${EMPRESA.nome}: ${euros(total(dados))}${dados.com_iva ? " com IVA" : " (IVA não incluído)"}. Qualquer dúvida, estou ao dispor. ${dados.tecnico || ""}`;

  return (
    <div className="space-y-4">
      {docs.desatualizado && (
        <div className="rounded-2xl border border-amber-600 bg-amber-50 p-4 space-y-3 text-sm text-stone-800">
          <p>Mudou o orçamento depois de alterar as listas à mão. As listas em baixo ainda têm as suas alterações antigas.</p>
          <button type="button" onClick={() => alterar({ edicoes: null })} className="h-11 px-4 rounded-xl bg-stone-900 text-white font-semibold inline-flex items-center gap-2"><RefreshCw className="h-4 w-4" />Refazer as listas</button>
        </div>
      )}
      <Lista titulo="Trabalho" nome="trabalhos" docs={docs} mudar={mudarLista("trabalhos")} />
      <Lista titulo="Material" nome="materiais" docs={docs} mudar={mudarLista("materiais")} />

      <Cartao titulo="Preço">
        <Numero label="Valor sem IVA" value={dados.valor} sufixo="€" placeholder="0,00" onChange={(v) => alterar({ valor: v })} />
        <Escolha label={`Somar IVA (${Math.round(TAXA_IVA * 100)}%)`} checked={!!dados.com_iva} onChange={(v) => alterar({ com_iva: v })} />
        <div className="grid grid-cols-2 gap-3">
          <Numero label="Dias em obra" value={dados.dias_previstos} placeholder="—" onChange={(v) => alterar({ dias_previstos: v })} />
          <Numero label="Validade" value={dados.validade} sufixo="dias" placeholder="—" onChange={(v) => alterar({ validade: v })} />
        </div>
        <div className="rounded-xl bg-stone-900 text-white px-4 py-3 flex items-center justify-between">
          <span className="text-sm text-stone-300">Total{dados.com_iva && dados.valor ? ` (IVA: ${euros(iva(dados))})` : ""}</span>
          <strong className="text-2xl text-amber-500 tabular-nums">{euros(total(dados))}</strong>
        </div>
      </Cartao>

      <Cartao titulo="Enviar ao cliente">
        <Escolha label="Mostrar a lista de material no PDF" checked={comMaterial} onChange={setComMaterial} />
        <button type="button" disabled={ocupado} onClick={enviarPdf} className="w-full h-14 rounded-xl bg-amber-500 text-stone-900 text-base font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60">
          {ocupado ? <Loader2 className="h-5 w-5 animate-spin" /> : <Share2 className="h-5 w-5" />}Enviar ou guardar PDF
        </button>
        {dados.telefone?.replace(/\D/g, "").length >= 9 && (
          <a href={linkWhatsApp(dados.telefone, mensagem)} target="_blank" rel="noopener noreferrer" className="w-full h-12 rounded-xl border border-stone-300 font-semibold inline-flex items-center justify-center gap-2"><MessageCircle className="h-5 w-5" />Mensagem no WhatsApp</a>
        )}
        {(dados.estado || "Rascunho") === "Rascunho" ? (
          <button type="button" disabled={ocupado} onClick={marcarEnviado} className="w-full h-12 rounded-xl border border-stone-900 font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"><Send className="h-5 w-5" />Marcar como enviado</button>
        ) : <p className="text-sm text-stone-600">Estado atual: <strong>{dados.estado}</strong></p>}
      </Cartao>
    </div>
  );
}

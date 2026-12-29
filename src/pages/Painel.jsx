import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calculator, CalendarDays, Copy, FileDown, FileSpreadsheet, Loader2, MapPin, MessageCircle, Pencil, Phone, Plus, Search, Trash2, Wallet, Zap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Orcamentos } from "@/api/dados";
import Detalhe from "@/components/painel/Detalhe";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { CAMPOS_ASSISTENTE, documentos } from "@/lib/assistente";
import { COR_ESTADO, ESTADOS, dataLocal, diasSemResposta, emDivida, euros, indicadores, iva, linkMapa, linkTelefone, linkWhatsApp, mostrarData, mudarEstado, total } from "@/lib/orcamentos";

const ORDEM = { "Em execução": 0, Aceite: 1, Enviado: 2, Rascunho: 3, Terminado: 4, Recusado: 5 };
const semAcentos = (s) => (s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

async function exportarExcel(lista) {
  const XLSX = await import("xlsx");
  const folha = XLSX.utils.json_to_sheet(lista.map((o) => ({
    "N.º": o.numero, Nome: o.nome, Telemóvel: o.telefone || "", Local: o.local || "", Data: mostrarData(o.data_orcamento), Estado: o.estado,
    "Valor sem IVA (€)": o.valor ?? "", "IVA (€)": o.valor == null ? "" : iva(o), "Total (€)": o.valor == null ? "" : total(o),
    "Pago (€)": o.valor_pago || 0, "Falta pagar (€)": o.valor == null ? "" : emDivida(o), "Dias previstos": o.dias_previstos ?? "", "Datas em obra": (o.datas_obra || []).map(mostrarData).join(", "),
  })));
  const livro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(livro, folha, "Orçamentos");
  XLSX.writeFile(livro, `orcamentos ${dataLocal()}.xlsx`);
}

function Indicador({ titulo, valor, nota, cor }) {
  return (
    <div className={`rounded-2xl border bg-white p-3.5 sm:p-5 border-l-4 ${cor}`}>
      <p className="text-xs sm:text-sm text-stone-600">{titulo}</p>
      <p className="text-lg sm:text-2xl font-bold text-stone-900 tabular-nums whitespace-nowrap">{euros(valor)}</p>
      <p className="text-xs text-stone-500 mt-0.5">{nota}</p>
    </div>
  );
}

const Estado = ({ o, mudar }) => (
  <select aria-label={`Estado de ${o.nome}`} value={o.estado} onChange={(e) => mudar(o, e.target.value)} className={`h-9 rounded-full px-3 !text-sm font-semibold border-0 cursor-pointer ${COR_ESTADO[o.estado]}`}>
    {ESTADOS.map((e) => <option key={e} className="bg-white text-stone-900">{e}</option>)}
  </select>
);

const botao = "h-11 w-11 lg:h-9 lg:w-9 rounded-lg inline-flex items-center justify-center text-stone-600 hover:bg-stone-100";

export default function Painel() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filtro, setFiltro] = useState(null);
  const [pesquisa, setPesquisa] = useState("");
  const [detalhe, setDetalhe] = useState(null); // orçamento aberto ou "novo"
  const [eliminar, setEliminar] = useState(null);

  const { data: lista = [], isLoading, error } = useQuery({ queryKey: ["orcamentos"], queryFn: Orcamentos.listar });
  const atualizar = () => queryClient.invalidateQueries({ queryKey: ["orcamentos"] });
  const opcoes = (depois) => ({ onError: (e) => toast.error(e.message), onSuccess: (r) => { atualizar(); depois?.(r); } });

  const guardar = useMutation({ mutationFn: ({ id, dados }) => (id ? Orcamentos.alterar(id, dados) : Orcamentos.criar(dados)), ...opcoes(() => { setDetalhe(null); toast.success("Guardado"); }) });
  const estado = useMutation({ mutationFn: ({ id, dados }) => Orcamentos.alterar(id, dados), ...opcoes() });
  const apagar = useMutation({ mutationFn: (id) => Orcamentos.eliminar(id), ...opcoes(() => toast.success("Orçamento eliminado")) });
  const duplicar = useMutation({
    mutationFn: async (id) => {
      const o = await Orcamentos.obter(id);
      const copia = Object.fromEntries(CAMPOS_ASSISTENTE.filter((c) => o[c] !== undefined).map((c) => [c, o[c]]));
      return Orcamentos.criar({ ...copia, nome: `${o.nome} (cópia)`, data_orcamento: dataLocal() });
    },
    ...opcoes((o) => navigate(`/orcamento/${o.id}`)),
  });
  const pdf = useMutation({
    mutationFn: async (id) => {
      const o = await Orcamentos.obter(id);
      if (!o.valor) throw new Error("Este orçamento ainda não tem valor.");
      const { criarPdf, descarregar, nomePdf } = await import("@/lib/orcamentoPdf");
      descarregar(await criarPdf(o, documentos(o), false), nomePdf(o));
    },
    onError: (e) => toast.error(e.message),
  });
  const mudar = (o, novo) => estado.mutate({ id: o.id, dados: mudarEstado(novo) });

  const k = useMemo(() => indicadores(lista), [lista]);
  const visiveis = useMemo(() => {
    const p = semAcentos(pesquisa.trim());
    return lista
      .filter((o) => (!filtro || o.estado === filtro) && (!p || semAcentos(`${o.nome} ${o.local} ${o.numero} ${o.telefone}`).includes(p)))
      .sort((a, b) => ORDEM[a.estado] - ORDEM[b.estado] || b.criado_em.localeCompare(a.criado_em));
  }, [lista, filtro, pesquisa]);
  const agenda = useMemo(() => {
    const hoje = dataLocal();
    const limite = dataLocal(new Date(Date.now() + 14 * 86400000));
    return lista.filter((o) => ["Aceite", "Em execução"].includes(o.estado))
      .flatMap((o) => (o.datas_obra || []).filter((d) => d >= hoje && d <= limite).map((d) => ({ d, o })))
      .sort((a, b) => a.d.localeCompare(b.d));
  }, [lista]);

  const espera = (o) => {
    const d = diasSemResposta(o);
    return d >= 3 ? <span className="text-xs font-semibold text-orange-700">Sem resposta há {d} dias</span> : null;
  };
  const acoes = (o) => (
    <>
      <button type="button" className={botao} title="Obra e pagamentos" aria-label={`Obra e pagamentos de ${o.nome}`} onClick={() => setDetalhe(o)}><Wallet className="h-4 w-4" /></button>
      {o.tem_assistente && (
        <>
          <button type="button" className={botao} title="PDF para o cliente" aria-label={`PDF de ${o.nome}`} disabled={pdf.isPending} onClick={() => pdf.mutate(o.id)}><FileDown className="h-4 w-4" /></button>
          <button type="button" className={botao} title="Duplicar" aria-label={`Duplicar ${o.nome}`} disabled={duplicar.isPending} onClick={() => duplicar.mutate(o.id)}><Copy className="h-4 w-4" /></button>
        </>
      )}
      <button type="button" className={`${botao} hover:text-red-700`} title="Eliminar" aria-label={`Eliminar ${o.nome}`} onClick={() => setEliminar(o)}><Trash2 className="h-4 w-4" /></button>
    </>
  );
  const abrir = (o) => (o.tem_assistente ? navigate(`/orcamento/${o.id}`) : setDetalhe(o));

  return (
    <div className="min-h-dvh bg-stone-100 pb-28 lg:pb-10">
      <header className="bg-stone-900 text-white pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold text-lg"><span className="h-9 w-9 rounded-xl bg-amber-500 text-stone-900 flex items-center justify-center"><Zap className="h-5 w-5 fill-current" /></span><span>Qu<span className="text-amber-500">Eletricista</span></span></Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/calculos" aria-label="Cálculos" className="h-11 px-3 rounded-xl inline-flex items-center gap-2 text-sm hover:bg-stone-800"><Calculator className="h-5 w-5" /><span className="hidden sm:inline">Cálculos</span></Link>
            <button type="button" aria-label="Exportar para Excel" onClick={() => exportarExcel(visiveis).catch(() => toast.error("Não foi possível exportar."))} className="h-11 px-3 rounded-xl inline-flex items-center gap-2 text-sm hover:bg-stone-800"><FileSpreadsheet className="h-5 w-5" /><span className="hidden sm:inline">Excel</span></button>
            <button type="button" aria-label="Registo rápido" onClick={() => setDetalhe("novo")} className="h-11 px-3 rounded-xl inline-flex items-center gap-2 text-sm hover:bg-stone-800"><Pencil className="h-5 w-5" /><span className="hidden sm:inline">Registo rápido</span></button>
            <Link to="/orcamento/novo" className="hidden lg:inline-flex h-11 px-5 rounded-xl bg-amber-500 text-stone-900 font-bold items-center gap-2"><Plus className="h-5 w-5" />Novo orçamento</Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-5 space-y-5">
        <h1 className="text-2xl font-bold text-stone-900">Orçamentos</h1>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Indicador titulo="Em dívida" valor={k.divida.valor} nota={plural(k.divida.n, "obra por receber", "obras por receber")} cor="border-l-red-500" />
          <Indicador titulo="Trabalho aceite" valor={k.carteira.valor} nota={`${plural(k.carteira.n, "obra", "obras")}, sem IVA`} cor="border-l-emerald-500" />
          <Indicador titulo="À espera de resposta" valor={k.espera.valor} nota={plural(k.espera.n, "orçamento", "orçamentos")} cor="border-l-blue-500" />
          <Indicador titulo="IVA de obras pagas" valor={k.iva.valor} nota={plural(k.iva.n, "obra terminada", "obras terminadas")} cor="border-l-amber-500" />
        </div>

        {agenda.length > 0 && (
          <section className="rounded-2xl border border-stone-200 bg-white p-4">
            <h2 className="font-bold flex items-center gap-2 mb-2"><CalendarDays className="h-5 w-5" />Próximas obras</h2>
            <ul className="flex gap-2 overflow-x-auto sem-barra">
              {agenda.map(({ d, o }) => (
                <li key={d + o.id}><button type="button" onClick={() => setDetalhe(o)} className="rounded-xl bg-stone-100 px-3.5 py-2 text-left whitespace-nowrap"><span className="block text-xs text-stone-600 capitalize">{new Date(`${d}T12:00:00`).toLocaleDateString("pt-PT", { weekday: "short", day: "numeric", month: "short" })}</span><span className="block font-semibold max-w-48 truncate">{o.nome}</span></button></li>
              ))}
            </ul>
          </section>
        )}

        <div className="space-y-3">
          <div className="relative lg:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
            <input type="search" aria-label="Pesquisar" placeholder="Nome, morada, telemóvel ou número" value={pesquisa} onChange={(e) => setPesquisa(e.target.value)} className="w-full h-12 rounded-xl border border-stone-300 bg-white pl-11 pr-3" />
          </div>
          <div className="-mx-4 px-4 flex gap-2 overflow-x-auto sem-barra">
            {[null, ...ESTADOS].map((e) => {
              const n = e ? lista.filter((o) => o.estado === e).length : lista.length;
              return <button key={e || "todos"} type="button" aria-pressed={filtro === e} onClick={() => setFiltro(e)} className={`h-10 px-4 rounded-full border text-sm whitespace-nowrap ${filtro === e ? "bg-stone-900 border-stone-900 text-white font-semibold" : "bg-white border-stone-300 text-stone-700"}`}>{e || "Todos"} ({n})</button>;
            })}
          </div>
        </div>

        {isLoading ? <div className="py-16 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-stone-400" /></div>
          : error ? <div className="rounded-2xl bg-white border border-red-200 p-8 text-center text-red-700">{error.message} <button type="button" onClick={atualizar} className="underline">Tentar de novo</button></div>
          : visiveis.length === 0 ? (
            <div className="rounded-2xl bg-white border border-stone-200 p-10 text-center text-stone-600">
              {lista.length ? "Nenhum orçamento corresponde à pesquisa." : <>Ainda não há orçamentos.<br /><Link to="/orcamento/novo" className="mt-4 inline-flex h-12 px-5 rounded-xl bg-amber-500 text-stone-900 font-bold items-center gap-2"><Plus className="h-5 w-5" />Criar o primeiro</Link></>}
            </div>
          ) : (
            <>
              <ul className="lg:hidden space-y-3">
                {visiveis.map((o) => (
                  <li key={o.id} className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <button type="button" onClick={() => abrir(o)} className="min-w-0 text-left"><span className="block font-bold text-lg leading-tight text-stone-900 break-words">{o.nome}</span><span className="block text-xs text-stone-500 mt-0.5">{o.numero} · {mostrarData(o.data_orcamento)}</span></button>
                      <Estado o={o} mudar={mudar} />
                    </div>
                    <div className="flex items-end justify-between gap-3">
                      <div><p className="text-xl font-bold tabular-nums">{o.valor == null ? "Sem valor" : euros(total(o))}</p>{o.com_iva && o.valor != null && <p className="text-xs text-stone-500">com IVA</p>}</div>
                      <div className="text-right text-sm">{["Aceite", "Em execução", "Terminado"].includes(o.estado) && o.valor != null && (emDivida(o) > 0 ? <span className="text-red-700 font-semibold">Falta {euros(emDivida(o))}</span> : <span className="text-emerald-700 font-semibold">Pago</span>)}{espera(o)}</div>
                    </div>
                    {(o.telefone || o.local) && (
                      <div className="flex gap-2">
                        {o.telefone && <><a href={linkTelefone(o.telefone)} aria-label={`Ligar a ${o.nome}`} className="h-11 flex-1 rounded-xl border border-stone-300 inline-flex items-center justify-center gap-1.5 text-sm"><Phone className="h-4 w-4" />Ligar</a><a href={linkWhatsApp(o.telefone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp de ${o.nome}`} className="h-11 flex-1 rounded-xl border border-stone-300 inline-flex items-center justify-center gap-1.5 text-sm"><MessageCircle className="h-4 w-4" />WhatsApp</a></>}
                        {o.local && <a href={linkMapa(o.local)} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${o.local} no Waze`} className="h-11 flex-1 rounded-xl border border-stone-300 inline-flex items-center justify-center gap-1.5 text-sm"><MapPin className="h-4 w-4" />Waze</a>}
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-stone-100 pt-2 -mb-1">
                      <button type="button" onClick={() => abrir(o)} className="h-11 text-sm font-bold">Abrir</button>
                      <div className="flex">{acoes(o)}</div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden lg:block rounded-2xl border border-stone-200 bg-white overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-stone-500 border-b border-stone-200">{["Cliente", "Morada", "Data", "Total", "Pago", "Falta", "Estado", ""].map((t, i) => <th key={i} className={`px-4 py-3 font-medium ${i > 2 && i < 6 ? "text-right" : ""}`}>{t}</th>)}</tr></thead>
                  <tbody>
                    {visiveis.map((o) => (
                      <tr key={o.id} className="border-b border-stone-100 last:border-0 hover:bg-stone-50">
                        <td className="px-4 py-3"><button type="button" onClick={() => abrir(o)} className="text-left"><span className="block font-bold text-stone-900 hover:underline">{o.nome}</span><span className="text-xs text-stone-500">{o.numero}{o.telefone && ` · ${o.telefone}`}</span></button></td>
                        <td className="px-4 py-3 max-w-56">{o.local ? <a href={linkMapa(o.local)} target="_blank" rel="noopener noreferrer" title="Abrir no Waze" className="line-clamp-2 text-stone-700 hover:underline">{o.local}</a> : "—"}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{mostrarData(o.data_orcamento) || "—"}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums font-semibold">{o.valor == null ? "—" : euros(total(o))}{o.com_iva && o.valor != null && <span className="block text-xs font-normal text-stone-500">com IVA</span>}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums"><button type="button" onClick={() => setDetalhe(o)} className="hover:underline">{euros(o.valor_pago || 0)}</button></td>
                        <td className={`px-4 py-3 text-right whitespace-nowrap tabular-nums ${emDivida(o) > 0 && ["Em execução", "Terminado"].includes(o.estado) ? "text-red-700 font-semibold" : "text-stone-600"}`}>{o.valor == null ? "—" : euros(emDivida(o))}</td>
                        <td className="px-4 py-3"><Estado o={o} mudar={mudar} /><div>{espera(o)}</div></td>
                        <td className="px-2 py-3 whitespace-nowrap text-right">{acoes(o)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
      </main>

      <Link to="/orcamento/novo" className="lg:hidden fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 h-14 px-6 rounded-full bg-amber-500 text-stone-900 font-bold shadow-lg inline-flex items-center gap-2"><Plus className="h-6 w-6" />Novo orçamento</Link>

      {detalhe && <Detalhe key={detalhe.id || "novo"} orcamento={detalhe === "novo" ? null : detalhe} fechar={() => setDetalhe(null)} aGuardar={guardar.isPending} guardar={(dados) => guardar.mutate({ id: detalhe.id, dados })} />}
      <AlertDialog open={!!eliminar} onOpenChange={(v) => !v && setEliminar(null)}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
          <AlertDialogHeader><AlertDialogTitle>Eliminar este orçamento?</AlertDialogTitle><AlertDialogDescription>O orçamento de {eliminar?.nome} será apagado e não pode ser recuperado.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction className="bg-red-700 text-white hover:bg-red-800" onClick={() => apagar.mutate(eliminar.id)}>Eliminar</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

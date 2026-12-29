import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Orcamentos } from "@/api/dados";
import { CAMPOS_ASSISTENTE, novoOrcamento } from "@/lib/assistente";
import { novoId } from "@/lib/orcamentos";

const chave = (id) => `orcamento:${id}`;
const lerLocal = (id) => {
  try {
    return JSON.parse(localStorage.getItem(chave(id)));
  } catch {
    return null;
  }
};
const guardarLocal = (id, v) => {
  try {
    if (v) localStorage.setItem(chave(id), JSON.stringify(v));
    else localStorage.removeItem(chave(id));
  } catch {
    // Sem espaço ou modo privado: continua a gravar no servidor.
  }
};
const soAssistente = (o) => Object.fromEntries(CAMPOS_ASSISTENTE.filter((c) => o[c] !== undefined).map((c) => [c, o[c]]));

/**
 * Orçamento aberto no assistente, com gravação automática.
 * Cada alteração fica logo no telemóvel e segue para o servidor um segundo depois.
 * Se não houver rede, volta a tentar até conseguir.
 */
export function useOrcamento(id) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState("");
  const [gravacao, setGravacao] = useState({ estado: "guardado" }); // guardado | espera | a-gravar | sem-nome | falhou
  const [recuperado, setRecuperado] = useState(false);
  const r = useRef({ id: null, existe: false, dados: null, versao: 0, gravada: 0, aGravar: null, relogio: 0, vivo: true });

  const gravar = useCallback(async function gravar() {
    const s = r.current;
    clearTimeout(s.relogio);
    if (s.aGravar) return s.aGravar.then(gravar);
    if (!s.dados || s.versao === s.gravada) return true;
    if (!s.dados.nome?.trim()) {
      if (s.vivo) setGravacao({ estado: "sem-nome" });
      return false;
    }
    const versao = s.versao;
    const corpo = soAssistente(s.dados);
    if (s.vivo) setGravacao({ estado: "a-gravar" });
    s.aGravar = (async () => {
      try {
        const o = s.existe ? await Orcamentos.alterar(s.id, corpo) : await Orcamentos.criar({ ...corpo, id: s.id });
        const novo = !s.existe;
        s.existe = true;
        s.gravada = versao;
        s.dados = { ...s.dados, id: o.id, numero: o.numero, estado: o.estado };
        if (novo) guardarLocal("novo", null);
        guardarLocal(s.id, s.versao === versao ? null : { id: s.id, dados: soAssistente(s.dados) });
        queryClient.invalidateQueries({ queryKey: ["orcamentos"] });
        if (s.vivo) {
          setDados(s.dados);
          setGravacao({ estado: s.versao === versao ? "guardado" : "espera" });
          if (novo) navigate(`/orcamento/${s.id}`, { replace: true });
        }
        return true;
      } catch (e) {
        if (s.vivo) setGravacao({ estado: "falhou", mensagem: e.message });
        return false;
      } finally {
        s.aGravar = null;
      }
    })();
    const ok = await s.aGravar;
    if (s.vivo && s.versao !== s.gravada) s.relogio = setTimeout(gravar, ok ? 300 : 8000);
    return ok;
  }, [navigate, queryClient]);

  const alterar = useCallback((mudanca) => {
    const s = r.current;
    s.dados = { ...s.dados, ...(typeof mudanca === "function" ? mudanca(s.dados) : mudanca) };
    s.versao++;
    setDados(s.dados);
    setGravacao({ estado: "espera" });
    guardarLocal(s.existe ? s.id : "novo", { id: s.id, dados: soAssistente(s.dados) });
    clearTimeout(s.relogio);
    s.relogio = setTimeout(gravar, 1000);
  }, [gravar]);

  useEffect(() => {
    const s = r.current;
    if (s.id && s.id === id) return; // acabou de ser criado aqui: já está carregado
    let cancelado = false;
    const abrir = (dadosNovos, idNovo, existe, porGravar) => {
      Object.assign(s, { id: idNovo, existe, dados: dadosNovos, versao: porGravar ? 1 : 0, gravada: 0 });
      setDados(dadosNovos);
      setErro("");
      setRecuperado(porGravar);
      setGravacao({ estado: porGravar ? "espera" : "guardado" });
      if (porGravar) s.relogio = setTimeout(gravar, 500);
    };
    const local = lerLocal(id);
    if (id === "novo") {
      abrir(local ? { ...novoOrcamento(), ...local.dados } : novoOrcamento(), local?.id || novoId(), false, !!local);
    } else {
      Orcamentos.obter(id).then(
        (o) => !cancelado && abrir({ ...novoOrcamento(), ...o, assistente: o.assistente || novoOrcamento().assistente, ...local?.dados }, id, true, !!local),
        (e) => {
          if (cancelado) return;
          if (local) abrir({ ...novoOrcamento(), ...local.dados }, id, true, true);
          else setErro(e.message);
        },
      );
    }
    return () => { cancelado = true; };
  }, [id, gravar]);

  useEffect(() => {
    const s = r.current;
    s.vivo = true;
    const tentar = () => gravar();
    const aoSair = () => document.visibilityState === "hidden" && gravar();
    window.addEventListener("online", tentar);
    document.addEventListener("visibilitychange", aoSair);
    return () => {
      s.vivo = false;
      window.removeEventListener("online", tentar);
      document.removeEventListener("visibilitychange", aoSair);
      gravar();
    };
  }, [gravar]);

  const recomecar = useCallback(() => {
    const s = r.current;
    guardarLocal("novo", null);
    clearTimeout(s.relogio);
    Object.assign(s, { id: novoId(), existe: false, dados: novoOrcamento(), versao: 0, gravada: 0 });
    setDados(s.dados);
    setRecuperado(false);
    setGravacao({ estado: "guardado" });
  }, []);

  return { dados, erro, gravacao, alterar, gravar, recomecar, recuperado: recuperado && id === "novo" };
}

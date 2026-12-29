import { gerar, novoEstado } from "@/lib/electricGenerator";
import { dataLocal } from "@/lib/orcamentos";

export const TIPOLOGIAS = {
  T0: { cozinha: 1, sala: 1, is: 1 },
  T1: { cozinha: 1, sala: 1, hall: 1, quarto: 1, is: 1 },
  T2: { cozinha: 1, sala: 1, hall: 1, corredor: 1, quarto: 2, is: 1 },
  T3: { cozinha: 1, sala: 1, hall: 1, corredor: 1, quarto: 3, is: 2 },
  T4: { cozinha: 1, sala: 1, hall: 1, corredor: 1, quarto: 4, is: 2 },
};

export const novoOrcamento = () => ({
  nome: "", telefone: "", email: "", local: "", tecnico: "Ricardo Queirós", data_orcamento: dataLocal(),
  valor: null, com_iva: false, dias_previstos: null, validade: null, notas: "",
  assistente: novoEstado(), edicoes: null,
});

export const CAMPOS_ASSISTENTE = Object.keys(novoOrcamento());

const obra = (o) => ({ nome: o.nome || "", local: o.local || "", tecnico: o.tecnico || "", data: o.data_orcamento || "" });

// Listas de trabalho e material: as geradas ou, se existirem, as alteradas à mão.
export function documentos(o) {
  const gerado = o.assistente ? gerar(o.assistente) : { trabalhos: [], materiais: [] };
  const { trabalhos, materiais, origem } = o.edicoes || {};
  return {
    obra: obra(o),
    gerado,
    trabalhos: trabalhos || gerado.trabalhos,
    materiais: materiais || gerado.materiais,
    desatualizado: !!o.edicoes && JSON.stringify(gerado) !== origem,
  };
}

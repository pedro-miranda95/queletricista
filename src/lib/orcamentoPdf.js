import { EMPRESA, TAXA_IVA } from "@/config";
import { euros, iva, mostrarData, total } from "@/lib/orcamentos";

// As letras do PDF não têm alguns símbolos: troca-os por equivalentes.
const limpo = (v) => String(v ?? "").replace(/[\u00a0\u202f]/g, " ").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/→/g, "->");

export const nomePdf = (o) => `Orçamento ${o.numero || ""} ${o.nome || ""}`.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim() + ".pdf";

export async function criarPdf(o, { trabalhos, materiais }, comMaterial) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const L = 16;
  const W = 210 - L * 2;
  const FIM = 275;
  let y = 0;
  const cabe = (h) => {
    if (y + h > FIM) {
      doc.addPage();
      y = 20;
    }
  };
  const letra = (tam, estilo = "normal", cor = 30) => {
    doc.setFont("helvetica", estilo);
    doc.setFontSize(tam);
    doc.setTextColor(cor);
  };

  doc.setFillColor(13, 15, 20);
  doc.rect(0, 0, 210, 32, "F");
  doc.setFillColor(255, 214, 0);
  doc.rect(0, 32, 210, 1.5, "F");
  letra(18, "bold", 255);
  doc.text(EMPRESA.nome, L, 15);
  letra(8.5, "normal", 200);
  doc.text(limpo(EMPRESA.descricao), L, 21);
  doc.text([EMPRESA.telefone, EMPRESA.email, EMPRESA.site, EMPRESA.nif && `NIF ${EMPRESA.nif}`].filter(Boolean).join("  ·  "), L, 26);
  letra(12, "bold", 255);
  doc.text(`Orçamento ${o.numero || ""}`.trim(), 210 - L, 15, { align: "right" });
  letra(8.5, "normal", 200);
  doc.text(mostrarData(o.data_orcamento), 210 - L, 21, { align: "right" });

  y = 44;
  const campo = (nome, valor) => {
    if (!valor) return;
    letra(10, "bold", 90);
    doc.text(nome, L, y);
    letra(10);
    const linhas = doc.splitTextToSize(limpo(valor), W - 28);
    doc.text(linhas, L + 28, y);
    y += linhas.length * 5 + 1;
  };
  campo("Cliente", o.nome);
  campo("Morada", o.local);
  campo("Telefone", o.telefone);
  campo("Técnico", o.tecnico);

  const lista = (titulo, itens) => {
    if (!itens.length) return;
    y += 6;
    cabe(20);
    letra(12, "bold");
    doc.text(titulo, L, y);
    doc.setDrawColor(255, 214, 0);
    doc.setLineWidth(0.8);
    doc.line(L, y + 2, L + W, y + 2);
    y += 8;
    letra(10);
    for (const item of itens) {
      const linhas = doc.splitTextToSize(limpo(item), W - 6);
      cabe(linhas.length * 5);
      doc.setFillColor(255, 214, 0);
      doc.circle(L + 1.2, y - 1.2, 0.9, "F");
      doc.text(linhas, L + 5, y);
      y += linhas.length * 5 + 1.5;
    }
  };
  lista("Trabalhos a realizar", trabalhos.filter((t) => t.trim()));

  y += 6;
  const linhasValor = o.com_iva ? [["Valor sem IVA", euros(o.valor)], [`IVA (${Math.round(TAXA_IVA * 100)}%)`, euros(iva(o))]] : [];
  cabe(linhasValor.length * 6 + 24);
  letra(10);
  for (const [nome, valor] of linhasValor) {
    doc.text(nome, L + W - 70, y);
    doc.text(valor, L + W - 4, y, { align: "right" });
    y += 6;
  }
  doc.setFillColor(13, 15, 20);
  doc.roundedRect(L + W - 76, y - 2, 76, 12, 2, 2, "F");
  letra(12, "bold", 255);
  doc.text("Total", L + W - 70, y + 5.7);
  doc.text(euros(total(o)), L + W - 4, y + 5.7, { align: "right" });
  y += 16;
  letra(9, "normal", 90);
  const notas = [
    !o.com_iva && "IVA não incluído.",
    o.dias_previstos && `Duração prevista: ${o.dias_previstos} dia${o.dias_previstos === 1 ? "" : "s"} em obra.`,
    o.validade && `Orçamento válido por ${o.validade} dias.`,
  ].filter(Boolean);
  for (const n of notas) {
    cabe(5);
    doc.text(n, L, y);
    y += 5;
  }

  if (comMaterial) lista("Material previsto", materiais.filter((t) => t.trim()));

  const paginas = doc.getNumberOfPages();
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i);
    letra(8, "normal", 140);
    doc.text(`${i} / ${paginas}`, 105, 289, { align: "center" });
  }
  return doc.output("blob");
}

export function descarregar(blob, nome) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// Abre a partilha do telemóvel (WhatsApp, e-mail...). Onde não existir, descarrega o PDF.
export async function partilhar(blob, nome) {
  const ficheiro = new File([blob], nome, { type: "application/pdf" });
  if (navigator.canShare?.({ files: [ficheiro] })) {
    try {
      await navigator.share({ files: [ficheiro], title: nome });
      return "partilhado";
    } catch (e) {
      if (e.name === "AbortError") return "cancelado";
    }
  }
  descarregar(blob, nome);
  return "descarregado";
}

import { toWordHtml } from "@/lib/electricGenerator";

const nomeFicheiro = (titulo, obra) => `${titulo} ${obra.nome || "obra"}`;

export function downloadWord(titulo, obra, itens) {
  const blob = new Blob(["\ufeff", toWordHtml(titulo, obra, itens)], { type: "application/msword" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${nomeFicheiro(titulo, obra)}.doc`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function printDoc(titulo, obra, itens) {
  const w = window.open("", "_blank");
  w.document.write(toWordHtml(titulo, obra, itens));
  w.document.close();
  w.print();
}

export async function downloadPdf(titulo, obra, itens) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  let y = 52;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(120);
  if (obra.tecnico) doc.text(obra.tecnico, 48, y);
  y += 26;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(25);
  doc.text(doc.splitTextToSize(`${titulo} ${obra.nome || ""}`.trim(), W - 96), W / 2, y, { align: "center" });
  y += 20;

  if (obra.local) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(90);
    doc.text(obra.local, W / 2, y, { align: "center" });
    y += 16;
  }
  y += 10;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(30);
  itens.forEach((item) => {
    const linhas = doc.splitTextToSize(`- ${item}`, W - 112);
    const altura = linhas.length * 15;
    if (y + altura > H - 56) {
      doc.addPage();
      y = 56;
    }
    doc.text(linhas, 48, y);
    y += altura + 6;
  });

  if (obra.data) {
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(obra.data.split("-").reverse().join("-"), W - 48, H - 36, { align: "right" });
  }

  doc.save(`${nomeFicheiro(titulo, obra)}.pdf`);
}
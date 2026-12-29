import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";

export default function CalcEmbed({ tool }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-stone-100">
        <div>
          <h3 className="text-sm font-semibold text-stone-900">{tool.titulo}</h3>
          <p className="text-xs text-stone-500 mt-0.5">{tool.descricao}</p>
        </div>
        <a
          href={tool.url.replace("/embed", "")}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs text-stone-500 hover:text-stone-900 inline-flex items-center gap-1"
        >
          Abrir <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <div className="relative bg-stone-50" style={{ height: tool.altura }}>
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-stone-500">
            <Loader2 className="h-4 w-4 animate-spin" /> A carregar calculadora…
          </div>
        )}
        <iframe
          src={tool.url}
          title={tool.titulo}
          onLoad={() => setLoaded(true)}
          loading="lazy"
          className="w-full h-full border-0"
        />
      </div>
      <p className="px-4 py-3 text-xs text-stone-500 border-t border-stone-100">
        <a href={tool.url.replace("/embed", "")} target="_blank" rel="noopener noreferrer" className="underline">Ferramenta de {tool.label}, por Circuia</a>. Precisa de internet.
      </p>
    </div>
  );
}
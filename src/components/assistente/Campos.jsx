import { useId, useState } from "react";
import { Check, ChevronDown, Minus, Plus } from "lucide-react";

const caixa = "w-full h-12 rounded-xl border border-stone-300 bg-white px-3.5 text-base text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500";

export function Texto({ label, value, onChange, ...props }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-stone-700">{label}</label>
      <input id={id} className={caixa} value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...props} />
    </div>
  );
}

// Número opcional: vazio = null. Aceita vírgula ou ponto.
export function Numero({ label, value, onChange, sufixo, ...props }) {
  const id = useId();
  const [texto, setTexto] = useState(null);
  const mostrado = texto ?? (value == null ? "" : String(value).replace(".", ","));
  const mudar = (t) => {
    if (!/^\d*([.,]\d{0,2})?$/.test(t)) return;
    setTexto(t);
    const n = parseFloat(t.replace(",", "."));
    onChange(Number.isNaN(n) ? null : n);
  };
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={id} className="block text-sm font-medium text-stone-700">{label}</label>}
      <div className="relative">
        <input id={id} type="text" inputMode="decimal" className={`${caixa} ${sufixo ? "pr-14" : ""}`} value={mostrado} onChange={(e) => mudar(e.target.value)} onFocus={(e) => e.target.select()} onBlur={() => setTexto(null)} {...props} />
        {sufixo && <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-stone-500 pointer-events-none">{sufixo}</span>}
      </div>
    </div>
  );
}

export function Contador({ label, value, onChange, max = 999 }) {
  const v = value || 0;
  const set = (n) => onChange(Math.min(max, Math.max(0, n)));
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className={`text-[15px] leading-tight ${v ? "font-semibold text-stone-900" : "text-stone-600"}`}>{label}</span>
      <div className="flex items-center shrink-0">
        <button type="button" aria-label={`Menos ${label}`} disabled={!v} onClick={() => set(v - 1)} className="h-11 w-11 rounded-full border border-stone-300 bg-white flex items-center justify-center active:bg-stone-100 disabled:opacity-30">
          <Minus className="h-5 w-5" />
        </button>
        <input
          type="text" inputMode="numeric" aria-label={label} value={v}
          onFocus={(e) => e.target.select()}
          onChange={(e) => /^\d*$/.test(e.target.value) && set(parseInt(e.target.value, 10) || 0)}
          className={`w-12 h-11 bg-transparent text-center text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500 rounded-lg ${v ? "text-stone-900" : "text-stone-400"}`}
        />
        <button type="button" aria-label={`Mais ${label}`} onClick={() => set(v + 1)} className="h-11 w-11 rounded-full bg-amber-500 text-stone-900 flex items-center justify-center active:bg-amber-400">
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

export function Opcoes({ label, options, value, onChange }) {
  return (
    <div className="space-y-1.5">
      {label && <p className="text-sm font-medium text-stone-700">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)} className={`min-h-11 px-4 py-2 rounded-xl border text-[15px] text-left ${value === o ? "bg-stone-900 border-stone-900 text-white font-semibold" : "bg-white border-stone-300 text-stone-700"}`}>{o}</button>
        ))}
      </div>
    </div>
  );
}

const OUTRO = "Outro";
export function OpcoesOuTexto({ label, options, value, onChange, placeholder }) {
  const [outro, setOutro] = useState(() => !!value && !options.includes(value));
  return (
    <div className="space-y-2">
      <Opcoes label={label} options={[...options, OUTRO]} value={outro ? OUTRO : value} onChange={(o) => { setOutro(o === OUTRO); onChange(o === OUTRO ? "" : o); }} />
      {outro && <input className={caixa} aria-label={`${label}: outro`} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

export function Escolha({ label, checked, onChange }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} className={`w-full min-h-12 flex items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-[15px] ${checked ? "border-stone-900 bg-amber-50 font-semibold text-stone-900" : "border-stone-300 bg-white text-stone-700"}`}>
      <span className={`h-6 w-6 shrink-0 rounded-md border flex items-center justify-center ${checked ? "bg-stone-900 border-stone-900 text-amber-500" : "border-stone-400"}`}>{checked && <Check className="h-4 w-4" strokeWidth={3} />}</span>
      {label}
    </button>
  );
}

export function Cartao({ titulo, ajuda, children }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
      {titulo && <div><h3 className="font-bold text-stone-900">{titulo}</h3>{ajuda && <p className="text-sm text-stone-500 mt-0.5">{ajuda}</p>}</div>}
      {children}
    </section>
  );
}

// Grupo fechado por omissão, para o ecrã mostrar só o essencial.
export function Grupo({ titulo, resumo, aberto = false, children }) {
  const [ver, setVer] = useState(aberto);
  return (
    <section className="rounded-2xl border border-stone-200 bg-white">
      <button type="button" aria-expanded={ver} onClick={() => setVer(!ver)} className="w-full min-h-14 flex items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="min-w-0"><span className="block font-bold text-stone-900">{titulo}</span>{resumo && <span className="block text-sm text-stone-500 truncate">{resumo}</span>}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${ver ? "rotate-180" : ""}`} />
      </button>
      {ver && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </section>
  );
}

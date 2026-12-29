import { CABOS, CORES_FIO } from "@/lib/electricGenerator";
import { Grupo, Numero } from "./Campos";

export default function PassoCabos({ a, setA }) {
  const set = (k, v) => setA((s) => ({ ...s, cabos: { ...s.cabos, [k]: v || 0 } }));
  const cor = (k, c) => setA((s) => {
    const atual = s.cores[k] || [];
    return { ...s, cores: { ...s.cores, [k]: atual.includes(c) ? atual.filter((x) => x !== c) : [...atual, c] } };
  });
  return (
    <div className="space-y-4">
      <p className="px-1 text-sm text-stone-600">Indique os metros só do que vai usar.</p>
      {CABOS.map(({ group, items, cores }, i) => {
        const usados = items.filter(([k]) => a.cabos[k] > 0);
        return (
          <Grupo key={group} titulo={group} aberto={i === 0 || usados.length > 0} resumo={usados.map(([k, l]) => `${l}: ${a.cabos[k]} m`).join(" · ")}>
            {items.map(([k, label]) => (
              <div key={k}>
                <div className="grid grid-cols-[1fr_8rem] items-center gap-3">
                  <span className="text-[15px] text-stone-700">{label}</span>
                  <Numero aria-label={`${group} ${label}, metros`} value={a.cabos[k] || null} sufixo="m" placeholder="0" onChange={(v) => set(k, v)} />
                </div>
                {cores && a.cabos[k] > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {CORES_FIO.map((c) => {
                      const on = (a.cores[k] || []).includes(c);
                      return <button key={c} type="button" aria-pressed={on} onClick={() => cor(k, c)} className={`h-10 px-3 rounded-lg border text-sm ${on ? "bg-stone-900 border-stone-900 text-white" : "border-stone-300 text-stone-700"}`}>{c}</button>;
                    })}
                  </div>
                )}
              </div>
            ))}
          </Grupo>
        );
      })}
    </div>
  );
}

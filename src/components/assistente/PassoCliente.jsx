import { Cartao, Texto } from "./Campos";

export default function PassoCliente({ dados, alterar }) {
  const c = (campo) => ({ value: dados[campo], onChange: (v) => alterar({ [campo]: v }) });
  return (
    <Cartao>
      <Texto label="Nome do cliente ou da obra *" placeholder="Ex.: Maria Silva" autoComplete="off" autoCapitalize="words" {...c("nome")} />
      <Texto label="Telemóvel" type="tel" inputMode="tel" placeholder="912 345 678" autoComplete="off" {...c("telefone")} />
      <Texto label="Morada" placeholder="Rua, número e localidade" autoComplete="off" {...c("local")} />
      <Texto label="E-mail (opcional)" type="email" inputMode="email" autoCapitalize="none" autoComplete="off" {...c("email")} />
      <div className="grid sm:grid-cols-2 gap-3">
        <Texto label="Data" type="date" {...c("data_orcamento")} />
        <Texto label="Técnico" {...c("tecnico")} />
      </div>
    </Cartao>
  );
}

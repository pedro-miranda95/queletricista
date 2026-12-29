import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import Assistente from "@/pages/Assistente";
import Calculos from "@/pages/Calculos";
import Painel from "@/pages/Painel";
import "@/index.css";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

const NaoEncontrada = () => (
  <div className="min-h-dvh flex flex-col items-center justify-center gap-4"><p>Página não encontrada.</p><Link to="/" className="underline">Voltar ao painel</Link></div>
);

// Na versão publicada, o login é feito pelo Cloudflare Access antes de a página chegar aqui.
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Painel />} />
        <Route path="/orcamento/:id" element={<Assistente />} />
        <Route path="/calculos" element={<Calculos />} />
        <Route path="/calculos/:slug" element={<Calculos />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Routes>
    </BrowserRouter>
    <Toaster richColors position="top-center" duration={2500} visibleToasts={1} offset={{ top: 76 }} mobileOffset={{ top: 116 }} />
  </QueryClientProvider>,
);

# QuEletricista: orçamentos

Uma só app com o assistente da EletriPlan e o painel da QuEletricista.

## Abrir no computador

1. Instale o Node.js 22.12 ou superior (https://nodejs.org).
2. Faça duplo clique em **Iniciar no computador.bat**. Da primeira vez demora mais, porque instala o que falta.
3. A app abre em http://localhost:5173. Deixe a janela preta aberta enquanto a usa.

Também pode usar a Linha de Comandos: `npm install` e depois `npm start`.

## Abrir no telemóvel, em casa

1. Ligue o telemóvel à mesma rede Wi-Fi do computador.
2. Faça duplo clique em **Iniciar com telemovel.bat**.
3. Se o Windows perguntar, permita o acesso em **redes privadas**.
4. Abra no telemóvel o endereço que aparece em "No telemóvel".

Neste modo não há login: quem estiver na mesma rede pode abrir a app. Use-o só na sua rede.

## Usar em casa dos clientes

Fora da sua rede, o telemóvel não chega ao computador. Para isso, publique a app no Cloudflare:

1. `npx wrangler login`
2. `npm run db:criar` e `npm run ficheiros:criar`. Copie o `database_id` e o `id` para `wrangler.jsonc`, no lugar dos zeros.
3. `npm run db:remoto`
4. `npm run publicar`
5. No painel do Cloudflare: **Workers & Pages** > **queletricista-orcamentos** > **Settings** > **Domains & Routes** > **Enable Cloudflare Access**. Escolha os e-mails autorizados, copie `POLICY_AUD` e `TEAM_DOMAIN` para `wrangler.jsonc` e publique de novo.

Até ao passo 5, a app publicada recusa todos os acessos. Os orçamentos feitos no computador não passam sozinhos para a versão publicada.

## Os seus dados

Os orçamentos e ficheiros ficam na pasta **dados**. Não a apague.

- **Cópia de segurança:** feche a app e corra `npm run copia`. A cópia fica na pasta `copias`.
- **Versão nova da app:** copie a pasta `dados` antiga para dentro da pasta nova.

## Personalizar

- `src/config.js`: telefone, e-mail e NIF que aparecem no PDF, e taxa de IVA.
- `src/lib/assistente.js`: divisões de cada tipologia (T0 a T4).
- `src/lib/tomadas.js`: critérios da calculadora de tomadas.

# Plano de ação — My Money App

Timebox: 90 min (fullstack + migração de build).

| MoSCoW | Item | Ganho | Esforço | Status |
|---|---|---|---|---|
| Must | JWT sem dados sensíveis (D1) | Alto | Baixo | ✅ |
| Must | Ciclos por usuário (D2) | Alto | Médio | ✅ |
| Must | Front rodando no Node 20 com Vite (D3) | Alto | Alto | ✅ |
| Must | Config por ambiente; segredo obrigatório (D5) | Alto | Baixo | ✅ |
| Should | Rotas explícitas + zod (D4) | Médio | Médio | ✅ |
| Should | Erros de rede tratados; contraste e rótulos (D6, D7) | Médio | Médio | ✅ axe 0 |
| Could | Gráfico de evolução mensal | Médio | Médio | Próximo ciclo |

## Ciclo de 03/11/2026

Executado em 06/11/2026, nas branches `feature/2026-11-06` → `developer/sprint-2026-11-12` → `main`.

### Produto

**Problema e público.** Quem estuda React com Redux quer um app de finanças pessoais que registre ciclos mensais de créditos e débitos e mostre o saldo.

**Hipótese e meta (proposta).** Praticar React com Redux: criar conta e ver o painel em menos de 1 minuto.

**O que a pesquisa trouxe.**

| Ideia | Fonte | Uso aqui |
|---|---|---|
| O orçamento pessoal compara receitas e despesas para chegar a uma sobra; o objetivo é fechar o mês com superávit | [Banco Central, Caderno de Educação Financeira](https://www.bcb.gov.br/pre/pef/port/caderno_cidadania_financeira.pdf) | O painel mostra quanto dos créditos sobrou, ou quanto os débitos passaram |
| Não existe percentual ideal único de poupança; cada pessoa define o seu | [Monitor do Mercado](https://monitordomercado.com.br/economia-2/366920-especialista-explica-por-que-nao-existe-porcentagem-ideal-para-cada-gasto-do-orcamento/) | O app mostra a taxa sem julgar se é boa ou ruim |

**Backlog priorizado (impacto × esforço).**

| Item | Impacto | Esforço | Destino |
|---|---|---|---|
| Taxa de poupança e resumo incompleto tratado | Médio | Baixo | Este ciclo |
| CI nos PRs para `developer/**` | Médio | Baixo | Este ciclo |
| Teste do cadastro de ciclo na tela | Alto | Médio | #15 |
| Estado de carregamento | Médio | Baixo | #16 |
| Evolução mensal | Médio | Médio | #19 |
| Proteção da `main` e publicação | Médio | Baixo (responsável) | #17, #18 |

**Fora do escopo.** Importação bancária e metas.

### Engenharia

**Arquitetura.** API Express 5 com rotas explícitas, zod e JWT; repositórios em memória (testes) ou MongoDB. Front React 18 + Redux, com Vite. O cálculo do consolidado fica em `frontend/src/common/format.js`.

**Riscos.** Sem publicação, ninguém de fora vê o app. A principal aceita push direto.

**Qualidade.** `node --test` na API (9), Vitest no front (8), build no CI. axe sem violações no último ciclo. Sem alertas no `npm audit --omit=dev`.

**Definição de pronto.** CI verde, teste novo, `MVP.md` e README atualizados.

### Plano de ação

**Executado neste ciclo.** Taxa de poupança no painel; reducer que transforma resposta sem dados em zero; gatilho do CI para `developer/**`; régua N1 e critério 10 corrigidos no `MVP.md`; seção de estado no README.

**Vira issue.** #15 a #19, listadas no README.

## Ciclo de 07/11/2026

> Executado em 09/11/2026. Nível N1. Sprint `developer/sprint-2026-11-12`, feature `feature/2026-11-07`.

### Produto

**Problema e público.** Quem controla finanças registra ciclos mensais de créditos e débitos e vê o saldo. Sem mudança.

**Meta do ciclo.** Fechar os critérios 3 (fluxo principal) e 6 (falhas tratadas): percorrer o cadastro de ciclo na tela e mostrar o carregamento.

**O que a pesquisa trouxe.**
- Mensagens de carregamento entram no critério 4.1.3 do WCAG (mensagens de status): devem ser anunciadas sem receber foco, com `role="status"`; erro com `role="alert"`. Fonte: [WCAG 4.1.3, explicação](https://wcag.dock.codes/documentation/wcag-success-criteria/wcag413/) e [briefing sobre estados de carregamento](https://a11y-fundamentals.netlify.app/briefings/4.1).
- Em português, o teclado do celular com `inputmode="decimal"` mostra vírgula, e campos numéricos variam entre navegadores; a recomendação é aceitar vírgula e ponto e converter no cliente e no servidor. Fontes: [Adobe React Aria, campo numérico internacional](https://react-aria.adobe.com/blog/how-we-internationalized-our-numberfield) e [W3C, formulários por localidade](https://www.w3.org/International/wiki/Locale-based_forms). O percurso na tela confirmou: "1500,50" era recusado pela API.

**Backlog do ciclo (impacto × esforço).**

| # | Item | Impacto | Esforço | Situação |
|---|---|---|---|---|
| 1 | API aceita valor com vírgula (achado no percurso) | Alto | Baixo | Feito |
| 2 | Carregamento no painel e na lista (#16) | Médio | Baixo | Feito |
| 3 | Teste do cadastro de ciclo na tela (#15) | Médio | Baixo | Feito |
| 4 | CI em push para `developer/**` | Baixo | Baixo | Feito |
| 5 | Mensagens de validação da API em português | Médio | Baixo | Issue |
| 6 | Evolução mensal no painel (#19) | Médio | Médio | Próximo ciclo |

**Fora do escopo.** Publicação (#18), importação bancária, metas.

### Engenharia

**Arquitetura.** Front React 18 + Redux (multi, thunk, promise) com Vite; API Express 5 + zod + Mongoose, com repositório em memória para testes e demonstração. As ações de busca agora despacham `*_REQUESTED` antes da promessa (redux-multi), e os reducers guardam `loading`. O esquema `money` da API converte "1.500,50" e "1500,50" antes de validar.

**Riscos.** Com vírgula, a API só aceita o formato brasileiro ("1500,50" ou "1.500,50"); misturas como "1,500.50" respondem 400. Sem vírgula vale o ponto decimal: "1.500" continua 1,5. Com dois pedidos de lista ao mesmo tempo, o primeiro a chegar desliga o "Carregando" (efeito só visual). Sem proteção na `main` (#17).

**Qualidade.** API: 10 testes (`npm test`). Front: 13 (`npx vitest run`) e build. Fluxo percorrido no navegador com axe.

**Definição de pronto.** CI verde no PR para a sprint; `docs/MVP.md` e README atualizados; PR da sprint para a `main` com `revisao-responsavel`.

### Plano de ação

**Este ciclo executa.** Itens 1 a 4.

**Vira issue.** Mensagens da API em português; título da tela em ordem (axe `heading-order`); #19 segue; #17 e #18 com o responsável.

## Ciclo de 16/11/2026

> Executado em 16/11/2026. Nível N1. Sprint `developer/sprint-2026-11-19` (criada a partir da `main` depois do merge do PR #27), feature `feature/2026-11-16`.

### Produto

**Problema e público.** Quem controla finanças registra ciclos mensais de créditos e débitos e vê o saldo. Sem mudança.

**Meta do ciclo.** Deixar o `docs/MVP.md` honesto com a régua atual: o critério 3 em N1 com interface exige teste Playwright no navegador, no CI, e o critério 8 exige axe dentro desse teste. Os dois estavam "Atende" só com percurso manual e jsdom.

**O que a pesquisa trouxe.**
- O Playwright recomenda o `@axe-core/playwright` para rodar o axe dentro do teste de ponta a ponta, filtrando por tags WCAG, e alerta que a varredura automática não substitui a revisão manual. Fonte: [Playwright, Accessibility testing](https://playwright.dev/docs/accessibility-testing).
- Os títulos devem seguir a hierarquia sem pular nível: um `h1` por tela e, abaixo dele, `h2`. Valor em destaque não é título. Fonte: [W3C WAI, Headings](https://www.w3.org/WAI/tutorials/page-structure/headings/). É a causa do `heading-order` do #24.
- O Mongoose 8 até a 8.24.6 tem quatro avisos altos (filtro de conexão sem `sanitizeFilter`, poluição de protótipo). A correção está na mesma versão maior. Fonte: [GHSA-gg4r-jv3p-qx3c](https://github.com/advisories/GHSA-gg4r-jv3p-qx3c) e `npm audit --omit=dev` em 16/11/2026.
- O Blueprint do Render cria a API e o site estático pelo `render.yaml`; o nome do serviço pode já existir em outra conta, e o endereço real muda. Fonte: [Render, Blueprint YAML Reference](https://render.com/docs/blueprint-spec). Em 16/11, `my-money-api.onrender.com` respondeu 404 com `x-render-origin-server: Render`, e `my-money-web.onrender.com` com `x-render-routing: no-server`.

**Backlog do ciclo (impacto × esforço).**

| # | Item | Impacto | Esforço | Situação |
|---|---|---|---|---|
| 1 | Mongoose 8.24.9 e patches de produção (audit alto) | Alto | Baixo | Este ciclo |
| 2 | MVP honesto: critérios 3, 8 e 9 contra a régua | Alto | Baixo | Este ciclo |
| 3 | Teste Playwright do fluxo principal com axe e job `e2e` no CI | Alto | Médio | Este ciclo |
| 4 | Ordem dos títulos (#24), conferida pelo axe no e2e | Médio | Baixo | Este ciclo |
| 5 | Código morto do CRA e CI duplicado em `ci/` | Baixo | Baixo | Este ciclo |
| 6 | `DEPLOY.md` atualizado (passos antigos já feitos) | Médio | Baixo | Este ciclo |
| 7 | Mensagens da API em português (#23), com teste na API e no e2e | Médio | Baixo | Este ciclo |
| 8 | Pedidos simultâneos (#25), evolução mensal (#19) | Médio | Médio | Issues |

**Fora do escopo.** Publicação (#18, do responsável), importação bancária, metas, React 19 e Redux 5 (versões maiores).

### Engenharia

**Arquitetura.** Sem mudança: front React 18 + Redux com Vite; API Express 5 + zod + Mongoose, com repositório em memória (`MONGODB_URI=memory`). O e2e sobe a API em memória e o Vite pelo `webServer` do Playwright, com portas próprias.

**Riscos.** O Dependabot está desligado (API 403); o `npm audit` é a única fonte, e o critério 9 fica "Parcial" (regra em decisão na [engenharia#33](https://github.com/douglasabnovato/engenharia/issues/33)). O app não tem tema escuro próprio: o axe roda só no tema claro. O nome `my-money-api` no Render é de outro serviço; desde 27/12/2026 o `render.yaml` usa `my-money-ciclos-api`.

**Qualidade.** API `npm test`, front `npm test` e build, e2e `npm run test:e2e` com axe (WCAG A e AA e `heading-order`) e teste de teclado. Auditoria de produção num job à parte.

**Definição de pronto.** CI verde no PR para a sprint (incluindo o job `e2e`), revisão independente feita, `docs/MVP.md` e README atualizados, PR da sprint para a `main` com `revisao-responsavel`.

### Plano de ação

**Este ciclo executa.** Itens 1 a 7.

**Vira issue.** Ligar os alertas do Dependabot (#29, responsável); exigir o check `e2e` no ruleset (#30, responsável); celular no e2e (#31); alterar e excluir no e2e (#32); versões maiores (#33); #25 e #19 seguem; #18 segue com o responsável.

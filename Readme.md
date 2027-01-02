> **Projeto de estudo (N1).** Sem publicação no ar: rode localmente (seção "Inicializar o projeto"). Critérios em [docs/MVP.md](docs/MVP.md): 10 de 10 aplicáveis atendidos, **Finalizado: sim**.

## Estado e próximos passos (`main` de 31/12/2026)

Sem link publicado: em 31/12/2026, `my-money-web.onrender.com` respondeu 404 (`curl`). A decisão de publicar está em [#18](https://github.com/douglasabnovato/my-money-app/issues/18).

**O que foi feito** (de 28 a 31/12/2026, na `main`; CI verde no [run 53045990948](https://github.com/douglasabnovato/my-money-app/actions/runs/53045990948))

- "1.500" vale mil e quinhentos, a sessão vencida volta para o login, e dá para salvar um ciclo só com débitos (PR [#46](https://github.com/douglasabnovato/my-money-app/pull/46)).
- Mongoose 9 na API, testado no CI com um MongoDB de verdade, e saldo negativo lido como "menos" pelo leitor de tela (PR [#47](https://github.com/douglasabnovato/my-money-app/pull/47)).
- Avisos com contraste também na saída ([#40](https://github.com/douglasabnovato/my-money-app/issues/40), PR [#48](https://github.com/douglasabnovato/my-money-app/pull/48)).
- Alertas do Dependabot: 0 abertos em 31/12/2026 ([#29](https://github.com/douglasabnovato/my-money-app/issues/29), PR [#50](https://github.com/douglasabnovato/my-money-app/pull/50)).

**Em 02/01/2027**

- Quando a API responde sem os dados do resumo, o aviso diz "Não foi possível ler o resumo", sem culpar a conexão, e o contorno do foco fica afastado do botão "Tentar de novo" ([#59](https://github.com/douglasabnovato/my-money-app/issues/59)).
- O contorno do foco aparece em todos os botões: fora deles nas telas claras, e em branco na barra de cima e no menu lateral ([#61](https://github.com/douglasabnovato/my-money-app/issues/61)).
- No celular, o Tab não entra mais no menu lateral fechado ([#63](https://github.com/douglasabnovato/my-money-app/issues/63)). Escolher um item, ou usar o Voltar, fecha o menu e leva o foco ao título da página; o Esc fecha e devolve o foco ao botão ([#66](https://github.com/douglasabnovato/my-money-app/issues/66)).

**Em 01/01/2027**

- O painel não mostra mais R$ 0,00 enquanto o resumo não chega nem quando o primeiro pedido falha ([#52](https://github.com/douglasabnovato/my-money-app/issues/52)). O aviso de falha ganhou contraste.
- A tela de excluir não tem mais os botões de adicionar, duplicar e remover linha, que ali não faziam nada ([#53](https://github.com/douglasabnovato/my-money-app/issues/53)).
- Quando o painel ou a lista de ciclos falha, o botão "Tentar de novo" refaz o pedido sem recarregar a página ([#55](https://github.com/douglasabnovato/my-money-app/issues/55)).
- Resposta da API sem os dados do resumo conta como falha, e não como saldo zero ([#56](https://github.com/douglasabnovato/my-money-app/issues/56)).

**Ciclo de 18/11/2026** (na `main` desde 19/11/2026, pelo PR [#39](https://github.com/douglasabnovato/my-money-app/pull/39))

- Lista e painel ignoram a resposta de um pedido antigo ([#25](https://github.com/douglasabnovato/my-money-app/issues/25)).
- Teste no navegador de alterar e excluir um ciclo, com o contraste dos botões corrigido ([#32](https://github.com/douglasabnovato/my-money-app/issues/32)).
- Teste no navegador em 375 px, com o menu aberto pelo botão; o botão do usuário ganhou nome no celular ([#31](https://github.com/douglasabnovato/my-money-app/issues/31)).
- Avisos com contraste também durante a entrada ([#35](https://github.com/douglasabnovato/my-money-app/issues/35)).

**Ciclo de 16/11/2026** (no PR [#34](https://github.com/douglasabnovato/my-money-app/pull/34) para a sprint `developer/sprint-2026-11-19`; na `main` desde 16/11/2026, pelo PR [#36](https://github.com/douglasabnovato/my-money-app/pull/36))

- Teste de ponta a ponta no navegador (Playwright) do fluxo principal: criar conta, cadastrar um ciclo com "1500,50", ver a lista e o painel somar. O axe roda em cada tela, e um teste faz o cadastro só com o teclado. Novos jobs `e2e` e `auditoria` no CI.
- O e2e achou e o ciclo corrigiu: títulos fora de ordem no painel ([#24](https://github.com/douglasabnovato/my-money-app/issues/24)), abas sem `tablist` e contraste no meio da animação dos avisos.
- Mensagens de validação da API em português, com o nome do campo da tela ([#23](https://github.com/douglasabnovato/my-money-app/issues/23)).
- Mongoose 8.24.9 (a 8.24.4 tinha 4 avisos altos) e patches de produção; código morto do CRA removido; `docs/DEPLOY.md` atualizado.
- Ciclos anteriores: carregamento, valor com vírgula e teste do cadastro de ciclo (PR [#22](https://github.com/douglasabnovato/my-money-app/pull/22)); `main` protegida ([#17](https://github.com/douglasabnovato/my-money-app/issues/17)).

**O que queremos fazer**

- [#30](https://github.com/douglasabnovato/my-money-app/issues/30) Exigir o check `e2e` no ruleset da `main` (responsável).
- [#33](https://github.com/douglasabnovato/my-money-app/issues/33) Atualizar React, Redux e jsdom para as versões maiores atuais.
- [#18](https://github.com/douglasabnovato/my-money-app/issues/18) Decidir a publicação no Render (responsável).
- Ligar as atualizações automáticas de segurança do Dependabot, hoje desligadas (responsável).

**Onde está a documentação**

- [docs/MVP.md](docs/MVP.md): estado de cada critério, com evidência e data.
- [docs/PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md): seção "Ciclo de 16/11/2026", com pesquisa e backlog.
- [docs/DEPLOY.md](docs/DEPLOY.md): passo a passo para publicar no Render com o MongoDB Atlas.

<h4 align="center"> 
	🚧 My Money App 🚧
</h4>   

<p align="center">
  <img alt="Entrada no computador: os campos E-mail e Senha, o botão Entrar e o link Novo usuário? Registrar aqui!" src="./docs/imagens/tela-computador-2026-12-26.png" width="620">
  <img alt="A entrada no celular, com os mesmos campos" src="./docs/imagens/tela-celular-2026-12-26.png" width="190">
</p>
<p align="center"><sub>Capturas de 26/12/2026, da versão deste README rodando no computador, em 1366 px e 375 px. As telas de dentro estão na seção Layout e são mais antigas.</sub></p>

## 🧠 O que aprendi

> Proposta de 01/11/2026, escrita a partir do código e das dependências. Ajuste com a sua experiência.

- Gerenciar o estado de um front React com Redux e formulários com Redux Form.
- Autenticar com JWT e guardar senhas com `bcryptjs`.
- Separar regras (`domain`) e acesso a dados (`repositories`) na API.
- Migrar um projeto antigo para Vite, mantendo testes no CI.

## 🌐 Publicação

- Fora do ar desde a conferência de 31/10/2026 (conferido de novo em 31/12/2026); para ver o projeto, rode localmente (seção "Inicializar o projeto").
- Passo a passo do deploy: [docs/DEPLOY.md](docs/DEPLOY.md). No plano gratuito a API dorme após 15 min sem acesso e leva cerca de 1 min para acordar.

## 💻 Tecnologias 🚀

Backend (v2)
- [x] 1. MongoDB + Mongoose 9
- [x] 2. Express 5 (rotas explícitas; o node-restful foi removido)
- [x] 3. JWT (payload mínimo) + bcryptjs
- [x] 4. zod, helmet, rate limit
- [x] 5. node:test + supertest

Frontend
- [x] 0. Vite (substitui react-scripts 1.x)
- [x] 1. AdminLTE 2 / Bootstrap 3 (somente CSS)
- [x] 2. React 18 - react-dom, react-router 7  
- [x] 3. Redux - react-redux, redux-form, redux-multi, redux-promise, redux-thunk, redux-toastr   
- [x] 4. Axios
- [x] 6. Redux DevTools
- [x] 7. Redux Form 
- [x] 8. Redux Toastr
- [x] 9. Redux Mult

## 🎨 Layout

<p align="center" style="display: flex; align-items: flex-start; justify-content: center;"> 
  <img alt="Dashboard no computador: R$ 10 em créditos, R$ 10 em débitos e R$ 0 de valor consolidado, com o menu à esquerda" title="#MyMoneyApp-Frontend-Dashboard" src="./.github/tela.jpg" width="400px"> 
  <img alt="Ciclos de Pagamentos no computador: a lista com nome, mês e ano e os botões de editar e excluir" title="#MyMoneyApp-Frontend-Cadastro" src="./.github/tela-3.jpg" width="400px">
  <img alt="Cliente de API com a atualização de um ciclo de pagamento: os créditos e débitos enviados e a resposta de sucesso em JSON" title="#MyMoneyApp-Backend" src="./.github/tela-1.jpg" width="400px"> 
  <img alt="Cliente de API com a criação de um ciclo sem o mês: a resposta de erro avisa que o campo é obrigatório" title="#MyMoneyApp-Backend-MessageErrors" src="./.github/tela-2.jpg" width="400px">   
  <img alt="Quatro terminais no Windows com o banco, o backend, o frontend e o Git em execução" title="#MyMoneyApp-Startando" src="./.github/tela-4.jpg" width="600px"> 
</p> 

## 🚀 Desafios 

- [x] Backend da aplicação de ciclos de pagamentos [189 - 203]  
- [x] Frontend da aplicação de ciclos de pagamentos [204 - 261] 
- [x] Melhorias e correções [262 - 265] 
- [x] Autenticação [backend] da aplicação de ciclos de pagamentos [264 - 275] 
- [x] Autenticação [frontend] da aplicação de ciclos de pagamentos [276 - 281] 
- [x] Atualização de dependências da aplicação de ciclos de pagamentos [282 - 283] 
- [ ] Deploy da aplicação de ciclos de pagamentos [284 - 286] — blueprint em `render.yaml`, passo a passo em [docs/DEPLOY.md](docs/DEPLOY.md)

## 🔐 O que mudou na v2 (ciclo MVP)

- Cada ciclo pertence a um usuário: ninguém vê, altera ou exclui ciclos de outra pessoa.
- O token JWT não carrega mais o hash da senha.
- O front roda no Node atual (Vite) e mostra erros de rede sem quebrar.
- Valores em reais formatados (R$ 1.234,56), mês por nome e status por lista.

Documentação: [docs/ANALISE.md](docs/ANALISE.md) · [docs/ARQUITETURA.md](docs/ARQUITETURA.md) · [docs/PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md)

## 🚀 Inicializar o projeto

```sh
# API
cd backend && cp .env.example .env    # MONGODB_URI e AUTH_SECRET
npm install && npm run dev            # :3003  (ou MONGODB_URI=memory para testar sem banco)

# Front
cd frontend && cp .env.example .env   # VITE_API_BASE=http://localhost:3003
npm install && npm run dev            # :5173
```

Testes: `npm test` em `backend/` (um deles só com MongoDB) e em `frontend/`. O Mongoose 9 rodou com um MongoDB de verdade no job `backend` do CI; a conexão com o Atlas só se confirma no deploy (31/12/2026). Em `backend/`, com `TEST_MONGODB_URI=mongodb://127.0.0.1:27017`, o roteiro dos repositórios roda também num MongoDB local; ele usa e apaga o banco `mymoney_teste`. Teste no navegador (sobe sozinho a API em memória na porta 3093 e o front na 5193):

```sh
cd frontend && npx playwright install chromium   # uma vez
npm run test:e2e                                 # desktop e 375 px, com axe e teclado
```

Deploy gratuito: `render.yaml` (API + site estático) com MongoDB Atlas M0, passo a passo em [docs/DEPLOY.md](docs/DEPLOY.md). CI: `.github/workflows/ci.yml`, em push e PR para a `main` e `developer/**`, com os jobs `backend`, `frontend`, `e2e` e `auditoria`.

### Instruções originais

 

#### Backend

- `git clone`: clonar
- Create file `package.json` with details.   
- Install the lib in the development mode: `npm i`   
- Run project in the development: `mongod`: subir o bd e `npm run dev`: startar o backend

#### Frontend

- Commands `mkdir frontend`. Create file `package.json` with details  
- Install the lib in the development mode: `npm i`   
- Run project in the development: `npm run dev` 
 
## 🚀 Construído projeto 

Backend - API Testando no Insomnia/Postman
- [x] 1. URL: /api/billingCycles, Método: GET, Operação: consultar todos os ciclos
- [x] 2. URL: /api/billingCycles/1, Método: GET, Operação: consultar o ciclo de ID = 1
- [x] 3. URL: /api/billingCycles, Método: POST, Operação: criar um novo ciclo 
- [x] 4. URL: /api/billingCycles/2, Método: PUT, Operação: alterar o ciclo de ID = 2
- [x] 5. URL: /api/billingCycles/3, Método: DELETE, Operação: remover o ciclo de ID = 3
- [x] 6. URL: /api/billingCycles/count, Método: GET, Operação: consultar a quantidade de ciclos
- [x] 7. URL: /api/billingCycles/summary, Método: GET, Operação: Consultar o sumário de ciclos
- [x] 8. Tratamento de Errors com mensagens personalizadas
- [x] 9. backend em produção: `npm start`
- [x] autenticação

Frontend - Layout Responsivo
- [x] 1. Template  
- [x] 2. Font Awesome
- [x] 3. Páginas: dashboard, cadastro de ciclos de pagamentos 
- [x] 4. Estrutura da Aplicação: header, sidebar, menu, menutree, menuitem, footer  
- [x] 5. Navegação com react-router
- [x] 6. Integração do Dashboard com o Redux: atenção as chamadas assíncronas: `const store = applyMiddleware(promise)(createStore)(reducers)`
- [x] 7. Ciclo de vida Redux com middlewares
- [x] 8. middleware redux mult para o dispatch passar um array
- [x] 9. warning: mudado connect por createConnection
- [x] 10. restartar backend
- [x] 11. componente creditList
- [x] 12. Responsividade do menu
- [x] 13. Navegação com o componente Link do `react-router`, mas decidi manter.
- [x] 14. Elemento de autenticação que determina se será exibido o auth ou o app
- [x] 15. atualizando projeto para `npm i -g create-react-app`, `npx create-react-app frontend`
- [x] warning: TypeError: Cannot read properties of undefined (reading 'credit') — em 06/11/2026 o reducer do painel passou a transformar resposta sem dados em zero (teste em `frontend/src/__tests__/app.test.jsx`)
- [x] warning: Unhandled Rejection (TypeError): Cannot read properties of undefined (reading 'credit') — mesma correção

## 📝 Licença

Este projeto está sob a licença MIT.

Feito com ❤️ por Douglas A B Novato 👋🏽 [Entre em contato!](https://www.linkedin.com/in/douglasabnovato/)
 
Fonte do projeto Por Leonardo Moura Leitão no [Curso React + Redux: Fundamentos e 2 Apps do Absoluto ZERO!](https://www.udemy.com/course/react-redux-pt/), [Cod3r](https://www.cod3r.com.br/), [Github Cod3r](https://github.com/cod3rcursos/next-crud)

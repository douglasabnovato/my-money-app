/* Fluxo principal no navegador: criar conta, cadastrar um ciclo e ver o painel somar; axe em cada tela e teste de teclado */
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

/* Conta fictícia, única por execução */
function conta(prefixo) {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  return { nome: `Pessoa Teste ${prefixo}`, email: `${prefixo}.${id}@empresa.test`, senha: 'Teste1234' }
}

/* axe sem violações nas regras WCAG A e AA, mais a ordem dos títulos (#24) */
async function semViolacoes(page) {
  const wcag = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(wcag.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).join(", ")}`)).toEqual([])
  const titulos = await new AxeBuilder({ page }).withRules(['heading-order', 'page-has-heading-one']).analyze()
  expect(titulos.violations.map(v => `${v.id}: ${v.nodes.length}`)).toEqual([])
}

test('cria conta, cadastra um ciclo com valor em reais e vê o painel somar', async ({ page }) => {
  const { nome, email, senha } = conta('fluxo')
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'My Money' })).toBeVisible()
  await semViolacoes(page)

  await page.getByRole('button', { name: 'Novo usuário? Registrar aqui!' }).click()
  await semViolacoes(page) // o cadastro mostra a regra da senha, que o login não tem
  await page.getByLabel('Nome').fill(nome)
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByLabel('Confirmar senha').fill(senha)
  await page.getByRole('button', { name: 'Registrar' }).click()

  await expect(page.getByRole('heading', { level: 1, name: /Dashboard/ })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Cadastre créditos para ver quanto sobra.' })).toBeVisible()
  await semViolacoes(page)

  await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /Ciclos de Pagamentos/ })).toBeVisible()
  await expect(page.getByText('Nenhum ciclo cadastrado. Use a aba “Incluir”.')).toBeVisible()

  await page.getByRole('tab', { name: 'Incluir' }).click()
  await page.getByLabel('Nome', { exact: true }).fill('Novembro')
  await page.getByLabel('Mês').selectOption({ label: 'Novembro' })
  await page.getByLabel('Ano').fill('2026')
  await page.getByLabel('Créditos: nome da linha 1').fill('Salário')
  await page.getByLabel('Créditos: valor da linha 1').fill('4000')
  await page.getByLabel('Débitos: nome da linha 1').fill('Aluguel')
  await page.getByLabel('Débitos: valor da linha 1').fill('1500,50')
  await page.getByLabel('Status da linha 1').selectOption('PAGO')
  await expect(page.locator('#tabCreate .box-body')).toContainText(/R\$\s2\.499,50/)
  await semViolacoes(page)

  /* Um POST real do navegador para a API: pega erro de origem e de CORS */
  await page.getByRole('button', { name: 'Incluir', exact: true }).click()
  await expect(page.getByText('Operação realizada com sucesso.')).toBeVisible()
  const linha = page.getByRole('row').filter({ hasText: 'Novembro' })
  await expect(linha).toContainText('2026')
  await expect(page.getByRole('button', { name: 'Alterar Novembro' })).toBeVisible()
  await semViolacoes(page)

  await page.getByRole('complementary', { name: 'Menu principal' }).getByRole('link', { name: 'Dashboard' }).click()
  const painel = page.locator('#conteudo')
  await expect(painel.locator('.small-box.bg-green')).toContainText(/R\$\s4\.000,00/)
  await expect(painel.locator('.small-box.bg-red')).toContainText(/R\$\s1\.500,50/)
  await expect(painel.locator('.small-box.bg-blue')).toContainText(/R\$\s2\.499,50/)
  await expect(page.getByRole('status').filter({ hasText: /Sobraram 62\s?% dos créditos/ })).toBeVisible()
  await semViolacoes(page)
})

test('cria conta só com o teclado, com foco visível em cada campo', async ({ page }) => {
  const { nome, email, senha } = conta('teclado')
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'My Money' })).toBeVisible()

  /* Ordem do Tab no login: e-mail, senha, Entrar, link de cadastro */
  const ordemLogin = ['auth-email', 'auth-password']
  for (const id of ordemLogin) {
    await page.keyboard.press('Tab')
    await expect(page.locator(`#${id}`)).toBeFocused()
  }
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeFocused()
  await page.keyboard.press('Tab')
  const cadastro = page.getByRole('button', { name: 'Novo usuário? Registrar aqui!' })
  await expect(cadastro).toBeFocused()
  /* O contorno é o que o app define em custom.css (3px, azul), não o padrão do navegador */
  const contorno = await cadastro.evaluate(el => { const c = getComputedStyle(el); return `${c.outlineWidth} ${c.outlineStyle} ${c.outlineColor}` })
  expect(contorno).toBe('3px solid rgb(27, 94, 156)')
  await page.keyboard.press('Enter')

  /* O botão vira "Já é cadastrado?" e o foco fica nele; Shift+Tab volta ao primeiro campo (Nome) */
  await expect(page.getByRole('button', { name: 'Já é cadastrado? Entrar aqui!' })).toBeFocused()
  /* Shift+Tab até o campo Nome, com limite, sem depender do número exato de paradas */
  for (let i = 0; i < 10 && !(await page.locator('#auth-name').evaluate(el => el === document.activeElement)); i++) {
    await page.keyboard.press('Shift+Tab')
  }
  const campos = [['auth-name', nome], ['auth-email', email], ['auth-password', senha], ['auth-confirm_password', senha]]
  for (const [id, valor] of campos) {
    await expect(page.locator(`#${id}`)).toBeFocused()
    await page.keyboard.type(valor)
    await page.keyboard.press('Tab')
  }
  await expect(page.getByRole('button', { name: 'Registrar' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: /Dashboard/ })).toBeVisible()
})
test('valor inválido mostra o erro em português e não salva o ciclo (#23)', async ({ page }) => {
  const { nome, email, senha } = conta('erro')
  await page.goto('/')
  await page.getByRole('button', { name: 'Novo usuário? Registrar aqui!' }).click()
  await page.getByLabel('Nome').fill(nome)
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByLabel('Confirmar senha').fill(senha)
  await page.getByRole('button', { name: 'Registrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /Dashboard/ })).toBeVisible()

  await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
  await page.getByRole('tab', { name: 'Incluir' }).click()
  await page.getByLabel('Nome', { exact: true }).fill('Dezembro')
  await page.getByLabel('Mês').selectOption({ label: 'Dezembro' })
  await page.getByLabel('Ano').fill('2026')
  await page.getByLabel('Débitos: nome da linha 1').fill('Aluguel')
  await page.getByLabel('Débitos: valor da linha 1').fill('abc')
  await page.getByRole('button', { name: 'Incluir', exact: true }).click()

  /* A API responde 400 com a frase em português, e a tela mostra a frase, sem o texto interno do zod */
  await expect(page.getByText('Débitos, linha 1, valor: informe um valor válido')).toBeVisible()
  await expect(page.getByText(/Invalid input|expected number/)).toHaveCount(0)
  await page.getByRole('tab', { name: 'Listar' }).click()
  await expect(page.getByText('Nenhum ciclo cadastrado. Use a aba “Incluir”.')).toBeVisible()
})

/* Cria uma conta nova e chega ao painel */
async function registrar(page, prefixo) {
  const { nome, email, senha } = conta(prefixo)
  await page.goto('/')
  await page.getByRole('button', { name: 'Novo usuário? Registrar aqui!' }).click()
  await page.getByLabel('Nome').fill(nome)
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill(senha)
  await page.getByLabel('Confirmar senha').fill(senha)
  await page.getByRole('button', { name: 'Registrar' }).click()
  await expect(page.getByRole('heading', { level: 1, name: /Dashboard/ })).toBeVisible()
}

/* Na tela de ciclos, inclui um ciclo com um crédito e um débito e volta à lista */
async function incluirCiclo(page, { nome, credito, debito }) {
  await page.getByRole('tab', { name: 'Incluir' }).click()
  await page.getByLabel('Nome', { exact: true }).fill(nome)
  await page.getByLabel('Mês').selectOption({ label: nome })
  await page.getByLabel('Ano').fill('2026')
  await page.getByLabel('Créditos: nome da linha 1').fill('Salário')
  await page.getByLabel('Créditos: valor da linha 1').fill(credito)
  await page.getByLabel('Débitos: nome da linha 1').fill('Aluguel')
  await page.getByLabel('Débitos: valor da linha 1').fill(debito)
  await page.getByRole('button', { name: 'Incluir', exact: true }).click()
  await expect(page.getByRole('button', { name: `Alterar ${nome}` })).toBeVisible()
}

/* Painel: crédito, débito e saldo */
async function conferirPainel(page, credito, debito, saldo) {
  await page.getByRole('complementary', { name: 'Menu principal' }).getByRole('link', { name: 'Dashboard' }).click()
  const painel = page.locator('#conteudo')
  await expect(painel.locator('.small-box.bg-green')).toContainText(credito)
  await expect(painel.locator('.small-box.bg-red')).toContainText(debito)
  await expect(painel.locator('.small-box.bg-blue')).toContainText(saldo)
}

test('altera e exclui um ciclo, e o painel acompanha (#32)', async ({ page }) => {
  await registrar(page, 'crud')
  await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
  await incluirCiclo(page, { nome: 'Outubro', credito: '4000', debito: '1000' })
  await conferirPainel(page, /R\$\s4\.000,00/, /R\$\s1\.000,00/, /R\$\s3\.000,00/)

  /* Alterar: o formulário chega preenchido (initialize do redux-form) e o novo débito muda o saldo */
  await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
  await page.getByRole('button', { name: 'Alterar Outubro' }).click()
  await expect(page.getByRole('tab', { name: 'Alterar' })).toHaveAttribute('aria-selected', 'true')
  const debito = page.getByLabel('Débitos: valor da linha 1')
  await expect(debito).toHaveValue('1000')
  await expect(page.getByRole('button', { name: /linha/ })).toHaveCount(6)
  await semViolacoes(page)
  await debito.fill('2500,25')
  /* O aviso do Incluir precisa sumir antes: com preventDuplicates, o aviso igual do Alterar seria descartado */
  await expect(page.locator('.redux-toastr .toastr')).toHaveCount(0, { timeout: 8000 })
  await page.getByRole('button', { name: 'Alterar', exact: true }).click()
  await expect(page.getByText('Operação realizada com sucesso.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Alterar Outubro' })).toBeVisible()
  await conferirPainel(page, /R\$\s4\.000,00/, /R\$\s2\.500,25/, /R\$\s1\.499,75/)

  /* Excluir: o formulário fica só para leitura; confirmar no botão "Excluir" apaga o ciclo */
  await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
  await page.getByRole('button', { name: 'Excluir Outubro' }).click()
  await expect(page.getByRole('tab', { name: 'Excluir' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByLabel('Nome', { exact: true })).toHaveAttribute('readonly', '')
  /* Só leitura: sem os botões de linha, que não teriam efeito (#53) */
  await expect(page.getByLabel('Débitos: valor da linha 1')).toHaveValue('2500.25')
  await expect(page.getByRole('button', { name: /linha/ })).toHaveCount(0)
  await semViolacoes(page)
  await page.getByRole('button', { name: 'Excluir', exact: true }).click()
  await expect(page.getByText('Nenhum ciclo cadastrado. Use a aba “Incluir”.')).toBeVisible()
  await expect(page.getByRole('row').filter({ hasText: 'Outubro' })).toHaveCount(0)
  await conferirPainel(page, /R\$\s0,00/, /R\$\s0,00/, /R\$\s0,00/)
})

test('painel sem resposta não mostra R$ 0,00, nem carregando nem depois da falha (#52)', async ({ page }) => {
  let falhar
  const espera = new Promise(r => { falhar = r })
  await page.route('**/billingCycles/summary', async rota => {
    await espera
    await rota.abort()
  })
  await registrar(page, 'espera')
  const valores = page.locator('#conteudo .small-box-valor')
  await expect(valores).toHaveText(['Carregando…', 'Carregando…', 'Carregando…'])
  await semViolacoes(page)

  falhar()
  await expect(page.getByRole('alert').filter({ hasText: 'Não foi possível atualizar o resumo' })).toBeVisible()
  await expect(valores).toHaveText([/Valor indisponível/, /Valor indisponível/, /Valor indisponível/])
  await expect(page.locator('#conteudo')).not.toContainText('R$')
  await semViolacoes(page)
})

/* Uma tela que falha, tenta de novo pelo teclado, falha outra vez e dá certo; axe em cada falha (#55) */
async function tentarDeNovo(page, { rota, regiao, aviso, carregando, abrir, chegou }) {
  let soltar
  let falha = true
  let espera = Promise.resolve()
  await page.route(rota, async r => {
    await espera
    await (falha ? r.abort() : r.continue())
  })
  const segurar = () => { espera = new Promise(r => { soltar = r }) }
  const area = page.getByRole('region', { name: regiao, exact: true })
  const alerta = area.getByRole('alert')
  const botao = area.getByRole('button', { name: 'Tentar de novo' })
  await abrir()
  await expect(alerta).toHaveText(aviso)
  await semViolacoes(page)

  await botao.focus()
  for (const proxima of ['falha', 'sucesso']) {
    segurar()
    falha = proxima === 'falha'
    await page.keyboard.press('Enter')
    await expect(area.getByRole('status')).toHaveText(carregando)
    await expect(alerta).toHaveCount(0)
    await expect(area).toBeFocused()
    await semViolacoes(page)
    soltar()
    if (proxima === 'falha') await expect(botao).toBeFocused()
  }
  await expect(area.getByText(chegou)).toBeVisible()
  await expect(alerta).toHaveCount(0)
  await expect(area).toBeFocused()
}

test('painel e lista: "Tentar de novo" refaz o pedido, pelo teclado (#55)', async ({ page }) => {
  await tentarDeNovo(page, {
    rota: '**/billingCycles/summary', regiao: 'Resumo', carregando: 'Carregando o resumo…',
    aviso: 'Não foi possível atualizar o resumo. Verifique a conexão.',
    abrir: () => registrar(page, 'denovo'), chegou: 'Cadastre créditos para ver quanto sobra.',
  })
  await tentarDeNovo(page, {
    rota: /\/billingCycles\?/, regiao: 'Lista de ciclos', carregando: 'Carregando ciclos…',
    aviso: 'Não foi possível carregar os ciclos. Verifique a conexão.',
    abrir: () => page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click(), chegou: 'Nenhum ciclo cadastrado. Use a aba “Incluir”.',
  })
})

test('resposta sem dados: o aviso não fala em conexão, e o contorno do foco fica a 4 px do botão (#59)', async ({ page }) => {
  /* A resposta é a da API, com o corpo trocado */
  await page.route('**/billingCycles/summary', async r => r.fulfill({ response: await r.fetch(), json: {} }), { times: 1 })
  await registrar(page, 'semdados')
  const area = page.getByRole('region', { name: 'Resumo', exact: true })
  await expect(area.getByRole('alert')).toHaveText('Não foi possível ler o resumo. Tente de novo.')
  await semViolacoes(page)

  const botao = area.getByRole('button', { name: 'Tentar de novo' })
  await page.keyboard.press('Tab')
  await botao.focus()
  expect(await botao.evaluate(b => { const e = getComputedStyle(b); return [e.outlineStyle, e.outlineWidth, e.outlineOffset] })).toEqual(['solid', '3px', '4px'])
  await page.keyboard.press('Enter')
  await expect(area.getByText('Cadastre créditos para ver quanto sobra.')).toBeVisible()
})

/* O anel só vale se contrasta (3:1) com o que está em volta dele: a cor do próprio botão, se fica por dentro, ou a do fundo, se fica por fora */
test('o contorno do foco se vê nos botões das telas, na barra de cima e no menu lateral', async ({ page }) => {
  const contorno = async alvo => {
    await page.keyboard.press('Shift')
    await alvo.focus()
    return alvo.evaluate(el => {
      const s = getComputedStyle(el)
      const fora = parseFloat(s.outlineOffset) >= 0
      let atras = fora ? el.parentElement : el
      while (/, 0\)$/.test(getComputedStyle(atras).backgroundColor)) atras = atras.parentElement
      const luz = cor => { const [r, g, b] = cor.match(/[\d.]+/g).slice(0, 3).map(v => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05 }
      const [a, b] = [luz(s.outlineColor), luz(getComputedStyle(atras).backgroundColor)]
      const borda = el.closest('.sidebar-menu')?.getBoundingClientRect().right ?? innerWidth
      return { visivel: el.matches(':focus-visible') && s.outlineStyle === 'solid' && Math.max(a, b) / Math.min(a, b) >= 3, distancia: s.outlineOffset, cabe: el.getBoundingClientRect().right + parseFloat(s.outlineOffset) + 3 <= borda }
    })
  }
  const ve = async (distancia, ...alvos) => { for (const alvo of alvos) expect(await contorno(alvo), String(alvo)).toEqual({ visivel: true, distancia, cabe: true }) }
  /* Nas telas claras, 2 px para fora do botão. Na barra de cima e no menu, 4 px para dentro: por fora, a borda o cortaria (#61) */
  const FORA = '2px'
  const DENTRO = '-4px'
  const botao = name => page.getByRole('button', { name, exact: true })

  await page.goto('/')
  await ve(FORA, botao('Entrar'))
  await registrar(page, 'contorno')
  await ve(DENTRO, botao('Mostrar ou esconder o menu'), page.locator('.main-header .logo'), botao('Cadastro'), page.getByRole('link', { name: 'Dashboard' }))
  const conta = page.locator('.navbar-custom-menu .dropdown-toggle')
  await ve(DENTRO, conta)
  await conta.click()
  await ve(FORA, botao('Sair'))
  await conta.click()

  await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
  await page.getByRole('tab', { name: 'Incluir' }).click()
  await ve(FORA, page.getByRole('tab', { name: 'Incluir' }), botao('Incluir'), botao('Cancelar'))
  for (const nome of ['Adicionar linha após a 1', 'Duplicar linha 1', 'Remover linha 1']) await ve(FORA, botao(nome).first())
})

test.describe('aviso com a animação normal (#35)', () => {
  /* Sem "reduzir movimento": a animação de entrada é a que a maioria das pessoas vê */
  test.use({ reducedMotion: 'no-preference' })

  test('o aviso de sucesso tem contraste na entrada e na saída, e some sozinho', async ({ page }) => {
    await registrar(page, 'aviso')
    await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
    await page.getByRole('tab', { name: 'Incluir' }).click()
    await page.getByLabel('Nome', { exact: true }).fill('Setembro')
    await page.getByLabel('Mês').selectOption({ label: 'Setembro' })
    await page.getByLabel('Ano').fill('2026')
    await page.getByLabel('Créditos: nome da linha 1').fill('Salário')
    await page.getByLabel('Créditos: valor da linha 1').fill('2000')
    await page.getByLabel('Débitos: nome da linha 1').fill('Luz')
    await page.getByLabel('Débitos: valor da linha 1').fill('150')
    /* A saída dura só .3s: a página para a animação assim que ela começa, para o teste não chegar tarde (#40) */
    await page.evaluate(() => document.addEventListener('animationstart', e => {
      if (e.target.matches('.redux-toastr .animated.fadeOut'))
        e.target.getAnimations().forEach(a => { a.pause(); a.currentTime = 50 })
    }))
    await page.getByRole('button', { name: 'Incluir', exact: true }).click()

    const aviso = page.locator('.redux-toastr .toastr').filter({ hasText: 'Operação realizada com sucesso.' })
    await expect(aviso).toBeVisible()
    /* axe logo depois de o aviso aparecer, ainda durante a entrada, três vezes */
    /* O axe dá como aprovado o que está fora da tela: contar as rodadas em que ele de fato avaliou o aviso */
    let avaliadas = 0
    for (let i = 0; i < 3; i++) {
      const r = await new AxeBuilder({ page }).include('.redux-toastr').withRules(['color-contrast']).analyze()
      expect(r.violations.map(v => `${v.id}: ${v.nodes.length}`)).toEqual([])
      if (r.passes.some(p => p.id === 'color-contrast' && p.nodes.length > 0)) avaliadas++
      await page.waitForTimeout(100)
    }
    expect(avaliadas).toBeGreaterThan(0)

    /* Saída (#40): o toastr troca a classe para fadeOut depois do timeOut de 4 s do messages.jsx.
       A animação está parada no começo da saída enquanto o axe olha */
    const saindo = page.locator('.redux-toastr .animated.fadeOut')
    await expect(saindo).toHaveCount(1, { timeout: 8000 })
    await expect.poll(() => saindo.evaluate(el => el.getAnimations().map(a => a.playState).join())).toBe('paused')
    expect(await saindo.evaluate(el => getComputedStyle(el).opacity)).toBe('1')
    const r = await new AxeBuilder({ page }).include('.redux-toastr').withRules(['color-contrast']).analyze()
    expect(r.violations.map(v => `${v.id}: ${v.nodes.length}`)).toEqual([])
    expect(r.passes.some(p => p.id === 'color-contrast' && p.nodes.length > 0)).toBe(true)
    await saindo.evaluate(el => el.getAnimations().forEach(a => a.play()))

    /* Depois da saída, o aviso sai do DOM */
    await expect(aviso).toHaveCount(0, { timeout: 8000 })
  })
})

test('no computador, escolher um item não muda o menu nem o foco', async ({ page }) => {
  await registrar(page, 'computador')
  const item = page.getByRole('complementary', { name: 'Menu principal' }).getByRole('link', { name: 'Ciclos de Pagamentos' })
  const larguraDoMenu = () => page.locator('.main-sidebar').evaluate(el => el.getBoundingClientRect().width)
  const antes = await larguraDoMenu()
  await item.click()
  await expect(page.getByRole('heading', { level: 1, name: /Ciclos de Pagamentos/ })).toBeVisible()
  await expect(item).toBeFocused()
  expect(await larguraDoMenu()).toBe(antes)
  /* Recolhido, continua recolhido */
  await page.getByRole('button', { name: 'Mostrar ou esconder o menu' }).click()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1, name: /Dashboard/ })).toBeVisible()
  expect(await page.evaluate(() => document.body.classList.contains('sidebar-collapse'))).toBe(true)
  await expect(page.getByRole('button', { name: 'Mostrar ou esconder o menu' })).toBeFocused()
})

test.describe('largura de celular (#31) @celular', () => {
  /* Sem rolagem lateral com o menu fechado: nem a página nem a moldura do AdminLTE (.wrapper, que esconde o excesso) passam da janela */
  async function semRolagemLateral(page) {
    const largura = await page.evaluate(() => ({
      pagina: document.documentElement.scrollWidth,
      moldura: document.querySelector('.wrapper').scrollWidth,
      conteudo: document.querySelector('.content-wrapper').scrollWidth,
      janela: window.innerWidth,
    }))
    expect(largura.pagina).toBeLessThanOrEqual(largura.janela)
    expect(largura.moldura).toBeLessThanOrEqual(largura.janela)
    expect(largura.conteudo).toBeLessThanOrEqual(largura.janela)
  }

  const menuAberto = page => page.evaluate(() => document.body.classList.contains('sidebar-open'))
  const botaoMenu = page => page.getByRole('button', { name: 'Mostrar ou esconder o menu' })

  /* Abre o menu lateral pelo botão */
  async function abrirMenu(page) {
    if (!(await menuAberto(page))) await botaoMenu(page).click()
    const link = page.getByRole('complementary', { name: 'Menu principal' }).getByRole('link', { name: 'Dashboard' })
    await link.scrollIntoViewIfNeeded()
    await expect(link).toBeInViewport()
  }

  /* Fecha o menu pelo mesmo botão */
  async function fecharMenu(page) {
    if (await menuAberto(page)) {
      await botaoMenu(page).scrollIntoViewIfNeeded()
      await botaoMenu(page).click()
    }
    await expect.poll(() => menuAberto(page)).toBe(false)
  }

  test('o Tab não entra no menu fechado, e aberto passa por todos os itens (#63)', async ({ page }) => {
    await registrar(page, 'tab')
    /* Do botão do menu até o rodapé, os nomes de quem recebe o foco dentro do menu */
    const noMenu = async () => {
      await botaoMenu(page).focus()
      const nomes = []
      for (let i = 0; i < 15; i++) {
        await page.keyboard.press('Tab')
        const { nome, fim } = await page.evaluate(() => { const e = document.activeElement; return { nome: e.closest('.main-sidebar') ? e.textContent.trim() : '', fim: !!e.closest('footer') } })
        if (nome) nomes.push(nome)
        if (fim) return nomes
      }
      throw new Error('o Tab não chegou ao rodapé')
    }
    expect(await noMenu()).toEqual([])
    await abrirMenu(page)
    expect(await noMenu()).toEqual(['Dashboard', 'Cadastro', 'Ciclos de Pagamentos'])
    await fecharMenu(page)
    await expect(page.locator('.main-sidebar')).toBeHidden()
    expect(await noMenu()).toEqual([])
  })

  test('ao fechar o menu, o foco volta ao botão; com "reduzir movimento", nada desliza (#63)', async ({ page }) => {
    await registrar(page, 'fechar')
    await abrirMenu(page)
    await page.getByRole('link', { name: 'Dashboard' }).focus()
    /* O clique pelo código não dá o foco ao botão, como no Safari. Um quadro depois, o menu já está no lugar final */
    const fechado = await botaoMenu(page).evaluate(async b => {
      b.click()
      await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)))
      const menu = document.querySelector('.main-sidebar')
      return { foco: document.activeElement === b, direita: menu.getBoundingClientRect().right, visivel: getComputedStyle(menu).visibility, pagina: document.querySelector('.content-wrapper').getBoundingClientRect().left }
    })
    expect(fechado).toEqual({ foco: true, direita: 0, visivel: 'hidden', pagina: 0 })
  })

  /* A página nova: menu fechado e escondido, tela na largura toda e foco no título, que o leitor de tela lê */
  async function paginaNova(page, titulo, { teclado = false } = {}) {
    const h1 = page.getByRole('heading', { level: 1, name: titulo })
    await expect(h1).toBeVisible()
    expect.soft(await menuAberto(page), 'menu aberto').toBe(false)
    await expect.soft(page.locator('.main-sidebar'), 'menu escondido').toBeHidden()
    await expect.soft.poll(() => page.evaluate(() => { const { left, right } = document.querySelector('.content-wrapper').getBoundingClientRect(); return [left, right, document.querySelector('.main-header').getBoundingClientRect().top] }), 'largura toda, no alto da página').toEqual([0, 375, 0])
    await expect.soft(h1, 'foco no título').toBeFocused()
    /* O contorno fica em volta do texto, e não da linha inteira, que parecia um campo para escrever */
    const contorno = await h1.evaluate(el => {
      const texto = document.createRange()
      texto.selectNodeContents(el)
      const { left, right, bottom } = el.getBoundingClientRect()
      return { sobra: Math.round(right - texto.getBoundingClientRect().right), cabe: left >= 7 && right <= innerWidth - 7, longeDoConteudo: document.querySelector('.content').firstElementChild.getBoundingClientRect().top - bottom >= 7, distancia: getComputedStyle(el).outlineOffset, visivel: el.matches(':focus-visible') }
    })
    expect.soft(contorno, 'contorno do título').toMatchObject({ sobra: 0, cabe: true, longeDoConteudo: true })
    if (teclado) expect.soft(contorno, 'contorno do título, pelo teclado').toMatchObject({ distancia: '4px', visivel: true })
    await semRolagemLateral(page)
  }

  for (const movimento of ['reduce', 'no-preference']) {
    test(`escolher um item fecha o menu e leva o foco ao título (#66, movimento: ${movimento})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: movimento })
      await registrar(page, 'escolher')
      const item = name => page.getByRole('complementary', { name: 'Menu principal' }).getByRole('link', { name })
      await abrirMenu(page)
      await item('Ciclos de Pagamentos').click()
      await paginaNova(page, /Ciclos de Pagamentos/)
      /* Pelo teclado */
      await abrirMenu(page)
      await item('Dashboard').focus()
      await page.keyboard.press('Enter')
      await paginaNova(page, /Dashboard/, { teclado: true })
      /* O item da página em que a pessoa já está */
      await abrirMenu(page)
      await item('Dashboard').click()
      await paginaNova(page, /Dashboard/)
      /* Tela baixa, com a página rolada: a nova começa do alto */
      await page.setViewportSize({ width: 375, height: 400 })
      await abrirMenu(page)
      await page.mouse.move(300, 300)
      await page.mouse.wheel(0, 120)
      await expect.poll(() => page.locator('.main-header').evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(-20)
      await item('Ciclos de Pagamentos').evaluate(a => a.click())
      await paginaNova(page, /Ciclos de Pagamentos/)
    })
  }

  test('Esc fecha o menu e devolve o foco ao botão (#66)', async ({ page }) => {
    await registrar(page, 'esc')
    await abrirMenu(page)
    await page.getByRole('link', { name: 'Ciclos de Pagamentos' }).focus()
    await page.keyboard.press('Escape')
    await expect(page.locator('.main-sidebar')).toBeHidden()
    await expect(botaoMenu(page)).toBeFocused()
    await expect(page.getByRole('heading', { level: 1, name: /Dashboard/ })).toBeVisible()
    /* Com o menu da conta também aberto, o Esc fecha um de cada vez */
    await abrirMenu(page)
    const conta = page.locator('.navbar-custom-menu .dropdown-toggle')
    await conta.click()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Sair', exact: true })).toBeHidden()
    expect(await menuAberto(page)).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.locator('.main-sidebar')).toBeHidden()
    await expect(botaoMenu(page)).toBeFocused()
  })

  test.describe('com toque', () => {
    test.use({ hasTouch: true, isMobile: true })

    test('fechado pelo toque, o botão do menu volta ao normal (#66)', async ({ page }) => {
      await registrar(page, 'toque')
      /* A cor final, sem esperar a transição */
      const aparencia = () => botaoMenu(page).evaluate(el => { el.getAnimations().forEach(a => a.finish()); const s = getComputedStyle(el); return [s.backgroundColor, s.textDecorationLine] })
      const antes = await aparencia()
      await botaoMenu(page).tap()
      await expect(page.locator('.main-sidebar')).toBeVisible()
      await botaoMenu(page).tap()
      await expect(page.locator('.main-sidebar')).toBeHidden()
      /* O "mouse em cima" que o navegador mantém depois do toque */
      await expect.poll(() => botaoMenu(page).evaluate(el => el.matches(':hover'))).toBe(true)
      expect(await aparencia()).toEqual(antes)
    })
  })

  test('o Voltar do navegador com o menu aberto mostra a página anterior inteira (#66)', async ({ page }) => {
    await registrar(page, 'voltar')
    await page.goto('/#/billingCycles')
    await expect(page.getByRole('heading', { level: 1, name: /Ciclos de Pagamentos/ })).toBeVisible()
    await abrirMenu(page)
    await page.goBack()
    await paginaNova(page, /Dashboard/)
  })

  test('fluxo principal em 375 px, com o menu aberto pelo botão', async ({ page }) => {
    await registrar(page, 'celular')
    expect(page.viewportSize().width).toBe(375)
    await semRolagemLateral(page)

    await abrirMenu(page)
    const menu = page.getByRole('complementary', { name: 'Menu principal' })
    await expect(menu.getByRole('link', { name: 'Ciclos de Pagamentos' })).toBeInViewport()
    await semViolacoes(page)

    await menu.getByRole('link', { name: 'Ciclos de Pagamentos' }).click()
    await expect(page.getByRole('heading', { level: 1, name: /Ciclos de Pagamentos/ })).toBeVisible()
    await fecharMenu(page)
    await incluirCiclo(page, { nome: 'Agosto', credito: '3000', debito: '1200,50' })
    await semRolagemLateral(page)
    await semViolacoes(page)

    await abrirMenu(page)
    await conferirPainel(page, /R\$\s3\.000,00/, /R\$\s1\.200,50/, /R\$\s1\.799,50/)
    await fecharMenu(page)
    await semRolagemLateral(page)
    await semViolacoes(page)
  })
})
/* Fim de fluxo.e2e.js */

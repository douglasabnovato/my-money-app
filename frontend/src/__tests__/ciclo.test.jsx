/* Fluxo de cadastro de ciclo na tela (API simulada) e estados de carregamento, vazio e erro */
import React from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import { Provider } from 'react-redux'
import { applyMiddleware, createStore } from 'redux'
import promiseModule from 'redux-promise'
import multiModule from 'redux-multi'
import thunkModule from 'redux-thunk'
import { initialize } from 'redux-form'

vi.mock('axios', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({ data: [{ _id: '1', name: 'Novembro', month: 11, year: 2026 }] })),
    post: vi.fn(() => Promise.resolve({ data: { _id: '1' } })),
  },
}))

import axios from 'axios'
import reducers from '../main/reducers'
import BillingCycleForm from '../BillingCycle/BillingCycleForm'
import { ItemList } from '../BillingCycle/ItemList'
import ListaLigada, { BillingCycleList } from '../BillingCycle/BillingCycleList'
import PainelLigado, { Dashboard } from '../Dashboard/Dashboard'
import { create, init } from '../BillingCycle/BillingCycleActions'
import { getSummary } from '../Dashboard/DashboardActions'
import dashboardReducer from '../Dashboard/DashboardReducer'
import billingReducer from '../BillingCycle/BillingCycleReducer'

const asMiddleware = mod => (typeof mod === 'function' ? mod : mod.default)
const [promise, multi, thunk] = [promiseModule, multiModule, thunkModule].map(asMiddleware)

/* Store igual ao de main.jsx, com um registro das ações despachadas */
function criarStore() {
  const tipos = []
  const registro = () => next => action => {
    if (action && action.type) tipos.push(action.type)
    return next(action)
  }
  /* O redux-promise devolve a rejeição a quem despachou; aqui ela é tratada, para não sobrar erro solto no teste */
  const tratar = () => next => action => {
    const r = next(action)
    ;[].concat(r).forEach(x => x && typeof x.catch === 'function' && x.catch(() => {}))
    return r
  }
  const store = createStore(reducers, applyMiddleware(tratar, multi, thunk, promise, registro))
  return { store, tipos }
}

beforeEach(() => vi.clearAllMocks())
afterEach(cleanup)

describe('cadastro de ciclo na tela', () => {
  it('preenche nome, mês, ano, um crédito e um débito, mostra o saldo e envia', async () => {
    const { store, tipos } = criarStore()
    store.dispatch(init())
    await waitFor(() => expect(tipos).toContain('BILLING_CYCLES_FETCHED'))
    expect(axios.get).toHaveBeenCalledTimes(1)
    render(
      <Provider store={store}>
        <BillingCycleForm onSubmit={values => store.dispatch(create(values))} submitLabel="Incluir" submitClass="primary" />
      </Provider>
    )
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Novembro' } })
    fireEvent.change(screen.getByLabelText('Mês'), { target: { value: '11' } })
    fireEvent.change(screen.getByLabelText('Ano'), { target: { value: '2026' } })
    fireEvent.change(screen.getByLabelText('Créditos: nome da linha 1'), { target: { value: 'Salário' } })
    fireEvent.change(screen.getByLabelText('Créditos: valor da linha 1'), { target: { value: '4000' } })
    fireEvent.change(screen.getByLabelText('Débitos: nome da linha 1'), { target: { value: 'Aluguel' } })
    fireEvent.change(screen.getByLabelText('Débitos: valor da linha 1'), { target: { value: '1500,50' } })

    expect(screen.getByText(/R\$\s2\.499,50/)).toBeTruthy()

    tipos.length = 0
    fireEvent.click(screen.getByRole('button', { name: 'Incluir' }))

    await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(1))
    const [url, corpo] = axios.post.mock.calls[0]
    expect(url).toMatch(/\/api\/billingCycles\/$/)
    expect(corpo).toMatchObject({ name: 'Novembro', month: '11', year: '2026' })
    expect(corpo.credits[0]).toEqual({ name: 'Salário', value: '4000' })
    expect(corpo.debts[0]).toMatchObject({ name: 'Aluguel', value: '1500,50' })
    /* Depois de salvar, a lista é pedida de novo e chega */
    await waitFor(() => expect(tipos).toContain('BILLING_CYCLES_FETCHED'))
    expect(axios.get).toHaveBeenCalledTimes(2)
    expect(store.getState().billingCycle.list).toHaveLength(1)
  })
})

describe('carregamento, vazio e erro', () => {
  it('reducers marcam carregamento e limpam ao chegar resposta ou erro', () => {
    let d = dashboardReducer(undefined, { type: 'BILLING_SUMMARY_REQUESTED' })
    expect(d.loading).toBe(true)
    d = dashboardReducer(d, { type: 'BILLING_SUMMARY_FETCHED', error: true, payload: new Error('x') })
    expect(d).toMatchObject({ loading: false, error: true })
    let b = billingReducer({ list: [], error: true, semDados: false, loading: false }, { type: 'BILLING_CYCLES_REQUESTED' })
    expect(b).toMatchObject({ loading: true, error: false, semDados: false })
    b = billingReducer(b, { type: 'BILLING_CYCLES_FETCHED', payload: { data: [] } })
    expect(b).toEqual({ list: [], error: false, semDados: false, loading: false })
  })

  it('as ações pedem carregamento antes da resposta', () => {
    expect(getSummary().map(a => a.type)).toEqual(['BILLING_SUMMARY_REQUESTED', 'BILLING_SUMMARY_FETCHED'])
  })

  it('lista: carregando, vazia e com erro', () => {
    const props = { getList() {}, showUpdate() {}, showDelete() {} }
    const { rerender } = render(<BillingCycleList {...props} list={[]} loading />)
    expect(screen.getByRole('status').textContent).toBe('Carregando ciclos…')
    expect(screen.queryByText(/Nenhum ciclo cadastrado/)).toBeNull()
    rerender(<BillingCycleList {...props} list={[]} />)
    expect(screen.getByText(/Nenhum ciclo cadastrado/)).toBeTruthy()
    rerender(<BillingCycleList {...props} list={[]} error />)
    expect(screen.getByRole('alert').textContent).toMatch(/Não foi possível carregar os ciclos/)
  })

  it('painel: carregando e depois a frase do resumo', () => {
    const { rerender } = render(<Dashboard getSummary={() => {}} summary={null} loading />)
    expect(screen.getByRole('status').textContent).toBe('Carregando o resumo…')
    rerender(<Dashboard getSummary={() => {}} summary={{ credit: 1000, debt: 250 }} />)
    expect(screen.getByRole('status').textContent).toMatch(/Sobraram 75\s?% dos créditos/)
  })
})

/* Painel e reducer ligados ao store, com a resposta da API na mão do teste */
describe('valores dos cartões do painel (#52)', () => {
  const ZERO = /R\$\s0,00/
  const cartoes = () => [...document.querySelectorAll('.small-box-valor')].map(c => c.textContent)
  const abrir = store => render(<Provider store={store}><PainelLigado /></Provider>)
  const falhar = () => axios.get.mockImplementationOnce(() => Promise.reject(new Error('rede')))

  it('antes da primeira resposta: carregando, sem valor em reais', () => {
    axios.get.mockImplementationOnce(() => new Promise(() => {}))
    abrir(criarStore().store)
    expect(cartoes()).toEqual(['Carregando…', 'Carregando…', 'Carregando…'])
    expect(screen.getByRole('status').textContent).toBe('Carregando o resumo…')
  })

  it('o primeiro pedido falha: aviso de erro e cartões sem R$ 0,00', async () => {
    falhar()
    abrir(criarStore().store)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Não foi possível atualizar o resumo/)
    expect(cartoes()).toEqual(['—Valor indisponível', '—Valor indisponível', '—Valor indisponível'])
  })

  it('uma falha depois mantém os valores anteriores', async () => {
    axios.get.mockImplementationOnce(() => Promise.resolve({ data: { credit: 4000, debt: 1500.5 } }))
    const { store } = criarStore()
    const { unmount } = abrir(store)
    await waitFor(() => expect(cartoes()[0]).toMatch(/4\.000,00/))
    const antes = cartoes()
    unmount()
    falhar()
    abrir(store)
    expect(cartoes()).toEqual(antes)
    await screen.findByRole('alert')
    expect(cartoes()).toEqual(antes)
  })

  it('resposta sem dados: o aviso não fala em conexão, e os cartões ficam sem R$ 0,00 (#56, #59)', async () => {
    axios.get.mockImplementationOnce(() => Promise.resolve({ data: {} }))
    abrir(criarStore().store)
    expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível ler o resumo. Tente de novo.')
    expect(cartoes()).toEqual(['—Valor indisponível', '—Valor indisponível', '—Valor indisponível'])
    /* A tentativa seguinte falha na rede: o aviso volta a falar em conexão */
    falhar()
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Não foi possível atualizar o resumo. Verifique a conexão.'))
  })

  it('zero de verdade aparece como R$ 0,00', async () => {
    axios.get.mockImplementationOnce(() => Promise.resolve({ data: { credit: 0, debt: 0 } }))
    abrir(criarStore().store)
    await waitFor(() => cartoes().forEach(c => expect(c).toMatch(ZERO)))
    expect(screen.getByRole('status').textContent).toBe('Cadastre créditos para ver quanto sobra.')
  })
})

describe('lista de ciclos sem lista na resposta (#58)', () => {
  const abrir = store => render(<Provider store={store}><ListaLigada /></Provider>)

  it.each([null, {}, 'erro'])('resposta 200 sem lista (%j) vira falha com botão "Tentar de novo", sem dizer vazio', async payload => {
    axios.get.mockImplementationOnce(() => Promise.resolve({ data: payload }))
    abrir(criarStore().store)
    expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível ler os ciclos. Tente de novo.')
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy()
    expect(screen.queryByText(/Nenhum ciclo cadastrado/)).toBeNull()

    axios.get.mockImplementationOnce(() => Promise.resolve({ data: [{ _id: '1', name: 'Casa', month: 12, year: 2026 }] }))
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByText('Casa')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('lista vazia de verdade continua dizendo "Nenhum ciclo cadastrado"', async () => {
    axios.get.mockImplementationOnce(() => Promise.resolve({ data: [] }))
    abrir(criarStore().store)
    expect(await screen.findByText(/Nenhum ciclo cadastrado/)).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('tentar de novo depois da falha (#55)', () => {
  const botao = () => screen.getByRole('button', { name: 'Tentar de novo' })
  const telas = [
    ['painel', { nome: 'Resumo', carregando: 'Carregando o resumo…', ok: { credit: 1000, debt: 250 }, chegou: /Sobraram 75\s?%/, Tela: PainelLigado }],
    ['lista', { nome: 'Lista de ciclos', carregando: 'Carregando ciclos…', ok: [{ _id: '1', name: 'Casa', month: 11, year: 2026 }], chegou: 'Casa', Tela: ListaLigada }],
  ]
  it.each(telas)('%s: falha, falha de novo e dá certo, sem perder o foco', async (_, { nome, carregando, ok, chegou, Tela }) => {
    let recusar
    axios.get
      .mockImplementationOnce(() => Promise.reject(new Error('rede')))
      .mockImplementationOnce(() => new Promise((_ok, erro) => { recusar = erro }))
      .mockImplementationOnce(() => Promise.resolve({ data: ok }))
    render(<Provider store={criarStore().store}><Tela /></Provider>)
    await screen.findByRole('alert')

    fireEvent.click(botao())
    expect(screen.getByRole('status').textContent).toBe(carregando)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('region', { name: nome }))

    recusar(new Error('rede'))
    await screen.findByRole('alert')
    expect(document.activeElement).toBe(botao())

    fireEvent.click(botao())
    await screen.findByText(chegou)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('region', { name: nome }))
    expect(axios.get).toHaveBeenCalledTimes(3)
  })

  it('a nova falha não puxa o foco de quem já foi para outro lugar', async () => {
    let recusar
    axios.get
      .mockImplementationOnce(() => Promise.reject(new Error('rede')))
      .mockImplementationOnce(() => new Promise((_ok, erro) => { recusar = erro }))
    render(<><button>Outro lugar</button><Provider store={criarStore().store}><PainelLigado /></Provider></>)
    await screen.findByRole('alert')
    fireEvent.click(botao())
    const outro = screen.getByRole('button', { name: 'Outro lugar' })
    outro.focus()
    recusar(new Error('rede'))
    await screen.findByRole('alert')
    expect(document.activeElement).toBe(outro)
  })
})

describe('botões das linhas (#53)', () => {
  const nomes = () => screen.queryAllByRole('button', { name: /linha/ }).map(b => b.getAttribute('aria-label'))
  const abrir = readOnly => {
    const { store } = criarStore()
    store.dispatch(init())
    store.dispatch(initialize('billingCycleForm', { credits: [{ name: 'Salário', value: 10 }], debts: [{ name: 'Aluguel', value: 5 }] }))
    render(<Provider store={store}><BillingCycleForm onSubmit={() => {}} readOnly={readOnly} submitLabel="Enviar" submitClass="primary" /></Provider>)
    return () => store.getState().form.billingCycleForm.values.credits
  }

  it('só leitura: nenhum botão de linha nem a coluna Ações; os dados continuam', () => {
    abrir(true)
    expect(nomes()).toEqual([])
    expect(screen.queryByText('Ações')).toBeNull()
    expect(screen.getByLabelText('Créditos: nome da linha 1').value).toBe('Salário')
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeTruthy()
  })

  it('só leitura: as funções também não mexem nas linhas, mesmo sem passar pelo botão', () => {
    const props = { readOnly: true, field: 'credits', list: [{}, {}], arrayInsert: vi.fn(), arrayRemove: vi.fn() }
    const travada = new ItemList(props)
    travada.add(1)
    travada.remove(0)
    expect(props.arrayInsert).not.toHaveBeenCalled()
    expect(props.arrayRemove).not.toHaveBeenCalled()
    const livre = new ItemList({ ...props, readOnly: false })
    livre.add(1)
    livre.remove(0)
    expect(props.arrayInsert).toHaveBeenCalledTimes(1)
    expect(props.arrayRemove).toHaveBeenCalledTimes(1)
  })

  it('edição: adicionar, duplicar e remover aparecem e funcionam', () => {
    const creditos = abrir(false)
    expect(nomes()).toHaveLength(6)
    const clicar = nome => fireEvent.click(screen.getAllByRole('button', { name: nome })[0])
    clicar('Duplicar linha 1')
    expect(creditos()).toEqual([{ name: 'Salário', value: 10 }, { name: 'Salário', value: 10 }])
    clicar('Adicionar linha após a 2')
    expect(creditos()).toHaveLength(3)
    expect(creditos()[2]).toEqual({})
    clicar('Remover linha 3')
    clicar('Remover linha 2')
    expect(creditos()).toEqual([{ name: 'Salário', value: 10 }])
  })
})
/* Fim de ciclo.test.jsx */

/* Sessão, valores digitados e linhas em branco */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { applyMiddleware, createStore } from 'redux'
import thunkModule from 'redux-thunk'

vi.mock('axios', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }))
vi.mock('../common/msg/errors', () => ({ showErrors: vi.fn() }))

import axios from 'axios'
import reducers from '../main/reducers'
import consts from '../consts'
import { validateToken } from '../auth/authActions'
import { vigiarSessao } from '../auth/vigiarSessao'
import { trimRows } from '../BillingCycle/BillingCycleActions'
import { lerValor } from '../common/format'

const thunk = typeof thunkModule === 'function' ? thunkModule : thunkModule.default
const entrar = store => store.dispatch({ type: 'USER_FETCHED', payload: { name: 'Pessoa', token: 't' } })

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
})

describe('valor digitado', () => {
  it('lê os mesmos formatos que a API', () => {
    expect(['1500,50', '1.500,50', '1.500', '1500.5', 1500.5].map(lerValor)).toEqual([1500.5, 1500.5, 1500, 1500.5, 1500.5])
    expect(['', undefined, 'abc', '1,500.50'].map(lerValor)).toEqual([0, 0, 0, 0])
  })
})

describe('linhas em branco', () => {
  it('saem só do fim, para o número da linha no erro continuar certo', () => {
    expect(trimRows([{}])).toEqual([])
    expect(trimRows([{ name: 'A' }, { name: ' ', value: '' }])).toEqual([{ name: 'A' }])
    expect(trimRows([{}, { name: 'B', value: 0 }])).toEqual([{}, { name: 'B', value: 0 }])
    expect(trimRows(undefined)).toEqual([])
  })
})

describe('sessão', () => {
  it('sair limpa os ciclos e o resumo de quem saiu', () => {
    const store = createStore(reducers, applyMiddleware(thunk))
    entrar(store)
    store.dispatch({ type: 'BILLING_CYCLES_FETCHED', payload: { data: [{ _id: '1' }] } })
    store.dispatch({ type: 'BILLING_SUMMARY_FETCHED', payload: { data: { credit: 10, debt: 5 } } })
    store.dispatch({ type: 'TOKEN_VALIDATED', payload: false })
    const { auth, billingCycle, dashboard } = store.getState()
    expect(auth.user).toBeNull()
    expect(billingCycle.list).toEqual([])
    expect(dashboard.summary).toEqual({ credit: 0, debt: 0 })
  })

  it('servidor fora do ar não apaga o acesso salvo; token recusado apaga', async () => {
    const store = createStore(reducers, applyMiddleware(thunk))
    entrar(store)
    axios.post.mockRejectedValueOnce(new Error('rede'))
    store.dispatch(validateToken('t'))
    await vi.waitFor(() => expect(store.getState().auth.checkFailed).toBe(true))
    expect(localStorage.getItem('_mymoney_user')).toContain('Pessoa')
    axios.post.mockResolvedValueOnce({ data: { valid: false } })
    store.dispatch(validateToken('t'))
    await vi.waitFor(() => expect(store.getState().auth.user).toBeNull())
    expect(localStorage.getItem('_mymoney_user')).toBeNull()
  })

  it('401 da API volta para o login; 401 do login (senha errada) não', async () => {
    let aoFalhar
    const falso = { interceptors: { response: { use: (_, f) => { aoFalhar = f } } } }
    const store = createStore(reducers, applyMiddleware(thunk))
    entrar(store)
    vigiarSessao(falso, store)
    const erro = url => ({ config: { url }, response: { status: 401, data: { errors: ['x'] } } })
    await expect(aoFalhar(erro(`${consts.OAPI_URL}/login`))).rejects.toBeTruthy()
    expect(store.getState().auth.validToken).toBe(true)
    await expect(aoFalhar(erro(`${consts.API_URL}/billingCycles`))).rejects.toBeTruthy()
    expect(store.getState().auth.validToken).toBe(false)
  })
})
/* Fim de sessao.test.jsx */

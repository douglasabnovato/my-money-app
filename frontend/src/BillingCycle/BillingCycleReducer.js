/* Lista de ciclos; em erro ou resposta sem lista mantém a lista anterior e marca a falha (#58);
   semDados diz que a conexão funcionou, para o aviso não culpar a rede */
/* Cada pedido leva um número (meta.requestId): resposta de pedido antigo é ignorada (#25) */
const INITIAL_STATE = { list: [], error: false, semDados: false, loading: false, requestId: 0 }

/* Resposta de um pedido que não é o último: não mexe no estado */
const isStale = (state, action) =>
    Boolean(action.meta && action.meta.requestId) && action.meta.requestId !== state.requestId

/* Reducer dos ciclos de pagamento */
export default (state = INITIAL_STATE, action) => {
    switch (action.type) {
        case 'BILLING_CYCLES_REQUESTED': {
            const requestId = (action.meta && action.meta.requestId) || state.requestId
            return { ...state, loading: true, error: false, semDados: false, requestId }
        }
        case 'BILLING_CYCLES_FETCHED': {
            if (isStale(state, action)) return state
            const data = action.payload && action.payload.data
            if (action.error || !Array.isArray(data)) return { ...state, error: true, semDados: !action.error, loading: false }
            return { ...state, list: data, error: false, loading: false }
        }
        default:
            return state
    }
}
/* Fim de BillingCycleReducer.js */

/* Resumo do dashboard: null até a primeira resposta, para o painel não mostrar um zero que não veio da API (#52) */
/* Erro de rede mantém os valores anteriores e sinaliza a falha; resposta sem credit ou sem debt conta como falha, e não como zero (#56);
   semDados diz que a conexão funcionou, para o aviso não culpar a rede (#59) */
/* Cada pedido leva um número (meta.requestId): resposta de pedido antigo é ignorada (#25) */
const INITIAL_STATE = { summary: null, error: false, semDados: false, loading: false, requestId: 0 }

/* Resposta de um pedido que não é o último: não mexe no estado */
const isStale = (state, action) =>
    Boolean(action.meta && action.meta.requestId) && action.meta.requestId !== state.requestId

/* A API sempre manda os dois números, mesmo sem ciclos */
const completo = data => Boolean(data) && Number.isFinite(data.credit) && Number.isFinite(data.debt)

/* Reducer do dashboard */
export default function (state = INITIAL_STATE, action) {
    switch (action.type) {
        case 'BILLING_SUMMARY_REQUESTED': {
            const requestId = (action.meta && action.meta.requestId) || state.requestId
            return { ...state, loading: true, error: false, semDados: false, requestId }
        }
        case 'BILLING_SUMMARY_FETCHED': {
            if (isStale(state, action)) return state
            const data = action.payload && action.payload.data
            if (action.error || !completo(data)) return { ...state, error: true, semDados: !action.error, loading: false }
            return { ...state, summary: { credit: data.credit, debt: data.debt }, error: false, loading: false }
        }
        default:
            return state
    }
}
/* Fim de DashboardReducer.js */

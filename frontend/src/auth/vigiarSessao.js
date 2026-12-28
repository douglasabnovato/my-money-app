/* Sessão vencida durante o uso: a API responde 401, e a tela volta para o login em vez de culpar a conexão */
import consts from '../consts'
import { logout } from './authActions'
import { showErrors } from '../common/msg/errors'

/* Liga a vigilância no axios recebido; o 401 do próprio login (senha errada) não conta */
export function vigiarSessao(axios, store) {
    return axios.interceptors.response.use(undefined, error => {
        const url = String((error && error.config && error.config.url) || '')
        const venceu = error && error.response && error.response.status === 401 && url.startsWith(`${consts.API_URL}/`)
        if (venceu && store.getState().auth.validToken) {
            showErrors(error)
            store.dispatch(logout())
        }
        return Promise.reject(error)
    })
}
/* Fim de vigiarSessao.js */

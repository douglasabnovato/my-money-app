import axios from "axios"
import consts from "../consts"
import { showErrors } from "../common/msg/errors"
import { toastr } from "react-redux-toastr"
import { reset as resetForm, initialize } from "redux-form"

import { showTabs, selectTab } from "../common/Tab/TabActions"

const BASE_URL = consts.API_URL
const INITIAL_VALUES = {credits: [{}], debts: [{}]}

/* Quantos ciclos a lista pede; é o máximo que a API entrega de uma vez */
export const LIST_LIMIT = 100

/* Linha sem nada preenchido */
const isBlank = item => !item || ["name", "value", "status"].every(k => String(item[k] ?? "").trim() === "")

/* Tira as linhas em branco do fim: o formulário sempre mostra uma, e ela impedia salvar um ciclo só com débitos */
export function trimRows(list){
    const rows = [...(list || [])]
    while (rows.length && isBlank(rows[rows.length - 1])) rows.pop()
    return rows
}

/* O formulário precisa de uma linha em cada lista: os botões de incluir ficam nela */
const withRows = cycle => ({
    ...cycle,
    credits: cycle.credits && cycle.credits.length ? cycle.credits : [{}],
    debts: cycle.debts && cycle.debts.length ? cycle.debts : [{}]
})

let lastRequestId = 0

/* Marca o carregamento antes do pedido (redux-multi) e entrega a lista depois (redux-promise) */
/* O número do pedido vai no meta; o redux-promise o mantém na ação da resposta (#25) */
export function getList(){
    const meta = { requestId: ++lastRequestId }
    const request = axios.get(`${BASE_URL}/billingCycles?limit=${LIST_LIMIT}`)
    return [
        { type: "BILLING_CYCLES_REQUESTED", meta },
        { type: "BILLING_CYCLES_FETCHED", payload: request, meta }
    ]
}

export function create(values){ 
    return submit(values, "post")
}

export function update(values){
    return submit(values, "put")
}

export function remove(values){
    return submit(values, "delete")
}



function submit(values, method){
    return dispatch => {

        const id = values._id ? values._id : ""
        const { _id, userId, __v, createdAt, updatedAt, ...payload } = values

        const url = `${BASE_URL}/billingCycles/${id}`
        const body = { ...payload, credits: trimRows(payload.credits), debts: trimRows(payload.debts) }

        /* Devolve a promessa: o formulário só aceita outro envio quando este terminar */
        return (method === "delete" ? axios.delete(url) : axios[method](url, body))
            .then(resp => {
                toastr.success("Sucesso", "Operação realizada com sucesso.") 
                dispatch(init())
            })
            .catch(showErrors)
    }
}

export function showUpdate(billingCycle){

    return [
        showTabs("tabUpdate"),
        selectTab("tabUpdate"),
        initialize("billingCycleForm", withRows(billingCycle))
    ]

}

export function showDelete(billingCycle){

    return [
        showTabs("tabDelete"),
        selectTab("tabDelete"),
        initialize("billingCycleForm", withRows(billingCycle))
    ]

}

export function init(){

    return [
        showTabs("tabList", "tabCreate"),
        selectTab("tabList"),
        ...getList(),
        initialize("billingCycleForm", INITIAL_VALUES)
    ]
    
}

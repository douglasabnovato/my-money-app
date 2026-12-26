import { combineReducers } from 'redux'
import { reducer as formReducer } from 'redux-form'
import { reducer as toastrReducer } from 'react-redux-toastr'

import DashboardReducer from '../Dashboard/DashboardReducer'
import TabReducer from '../common/Tab/TabReducer'

import BillingCycleReducer from '../BillingCycle/BillingCycleReducer'
import AuthReducer from '../auth/authReducer'

const rootReducer = combineReducers({
    dashboard: DashboardReducer,
    tab: TabReducer,
    billingCycle: BillingCycleReducer,
    form: formReducer,
    toastr: toastrReducer,
    auth: AuthReducer
})

/* Ao sair, só ficam a autenticação e os avisos: os ciclos de uma pessoa não aparecem para a próxima */
export default (state, action) => {
    if (state && action.type === 'TOKEN_VALIDATED' && !action.payload) {
        return rootReducer({ auth: state.auth, toastr: state.toastr }, action)
    }
    return rootReducer(state, action)
}

import React, { Component } from "react"
import { connect } from "react-redux"
import { bindActionCreators } from "redux"
import { reduxForm, Field, formValueSelector } from "redux-form"

import { init } from "./BillingCycleActions"
import LabelAdnInput from "../common/form/LabelAdnInput"
import ItemList from "./ItemList"
import Summary from "./Summary"
import { lerValor } from "../common/format"

export const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]

class BillingCycleForm extends Component { 

    calculateSummary(){
        const toCents = v => Math.round(lerValor(v) * 100)
        const total = list => (list || []).reduce((t, item) => t + toCents(item && item.value), 0) / 100
        return {
            sumOfCredits: total(this.props.credits),
            sumOfDebts: total(this.props.debts)
        }
    }

    render(){
        const { handleSubmit, submitting, readOnly, credits, debts } = this.props
        const { sumOfCredits, sumOfDebts } = this.calculateSummary()
        return (
            <form onSubmit={submitting ? e => e.preventDefault() : handleSubmit} aria-busy={!!submitting} noValidate>
                <div className="box-body">

                    <Field name="name" readOnly={readOnly}
                        component={LabelAdnInput} 
                        label="Nome"
                        cols="12 4"
                        placeholder="Informe o nome"
                    />
                    <Field name="month" readOnly={readOnly}
                        component={LabelAdnInput}
                        label="Mês"
                        cols="12 4">
                        <option value="">Selecione</option>
                        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                    </Field>
                    <Field name="year" readOnly={readOnly}
                        component={LabelAdnInput}
                        type="number"
                        label="Ano"
                        cols="12 4"
                        placeholder="Informe o ano"
                    />

                    <Summary credit={sumOfCredits} debt={sumOfDebts}/>

                    <ItemList cols="12 6" list={credits} readOnly={readOnly}
                        field="credits" legend="Créditos"/>
                    <ItemList cols="12 6" list={debts} readOnly={readOnly}
                        field="debts" legend="Débitos" showStatus={true}/>
                </div>
                <div className="box-footer"> 
                    <button type="submit" className={`btn btn-${this.props.submitClass}`}>
                        {submitting ? "Enviando…" : this.props.submitLabel}</button>
                    <button type="button" className="btn btn-default" onClick={this.props.init}>
                        Cancelar
                    </button>
                </div>
            </form>
        )
    }
}

BillingCycleForm = reduxForm({form: "billingCycleForm", destroyOnUnmount: false})(BillingCycleForm)

const selector = formValueSelector("billingCycleForm")

const mapStateToProps = state => ({
    credits: selector(state, "credits"),
    debts: selector(state, "debts")
})

const mapDispatchToProps = dispatch => bindActionCreators({init}, dispatch)

export default connect(mapStateToProps, mapDispatchToProps)(BillingCycleForm)

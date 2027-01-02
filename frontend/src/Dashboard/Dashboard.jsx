import React, { Component } from 'react'
import { connect } from 'react-redux'
import { bindActionCreators } from 'redux'

import { getSummary } from './DashboardActions'

import ContentHeader from '../common/template/ContentHeader'
import Content from '../common/template/Content'
import ValueBox from  '../common/widget/ValueBox'
import Row from  '../common/layout/Row'
import AreaComFalha from '../common/msg/AreaComFalha'
import { consolidar, formatBRL, formatPercent } from '../common/format'

/* Frase sobre a parte dos créditos que sobrou depois dos débitos */
export function fraseTaxa({ taxa, saldo }) {
    if (taxa === null) return 'Cadastre créditos para ver quanto sobra.'
    if (saldo < 0) return `Os débitos passam dos créditos em ${formatBRL(-saldo)}.`
    return `Sobraram ${formatPercent(taxa)} dos créditos.`
}

/* Sem resposta ainda, o cartão não mostra valor em reais: diz que carrega ou que não há valor (#52) */
function valorDoCartao(summary, error, valor) {
    if (summary) return formatBRL(valor)
    if (!error) return <span className='carregando'>Carregando…</span>
    return <><span aria-hidden='true'>—</span><span className='sr-only'>Valor indisponível</span></>
}

export class Dashboard extends Component {

    componentDidMount() {
        this.props.getSummary()
    }

    render() {
        const { error, semDados, loading, summary } = this.props
        const resumo = consolidar(summary)
        const { credit, debt, saldo } = resumo
        return (
            <div> 
                <ContentHeader title='Dashboard' small='Versão 1.0' />
                <Content>
                    <AreaComFalha nome='Resumo' falhou={error} aoTentar={this.props.getSummary}
                        aviso={semDados ? 'Não foi possível ler o resumo. Tente de novo.' : 'Não foi possível atualizar o resumo. Verifique a conexão.'}>
                        <Row> 
                            <ValueBox cols='12 4' color='green' icon='bank'
                                value={valorDoCartao(summary, error, credit)} text='Total de Créditos' />
                            <ValueBox cols='12 4' color='red' icon='credit-card'
                                value={valorDoCartao(summary, error, debt)} text='Total de Débitos' />
                            <ValueBox cols='12 4' color='blue' icon='money'
                                value={valorDoCartao(summary, error, saldo)} text='Valor Consolidado' />
                        </Row> 
                        {!error && <p className='lead' role='status'>{loading || !summary ? 'Carregando o resumo…' : fraseTaxa(resumo)}</p>}
                    </AreaComFalha>
                </Content> 
            </div>
        )
    }
}

const mapStateToProps = state => ({ summary: state.dashboard.summary, error: state.dashboard.error, semDados: state.dashboard.semDados, loading: state.dashboard.loading })
const mapDispatchToProps = dispatch => bindActionCreators({getSummary}, dispatch)

export default connect(mapStateToProps, mapDispatchToProps)(Dashboard)
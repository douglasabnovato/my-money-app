/* Área de uma tela que busca dados: aviso de falha com "Tentar de novo" e o foco cuidado durante a nova tentativa (#55) */
import React, { Component } from 'react'

export default class AreaComFalha extends Component {

    area = React.createRef()
    botao = React.createRef()

    /* O botão some durante o pedido: o foco vai antes para a área, para não voltar ao começo da página */
    tentar = () => {
        this.area.current.focus()
        this.props.aoTentar()
    }

    /* Falhou de novo: o foco volta ao botão, se a pessoa não tiver ido para outro lugar */
    componentDidUpdate(antes) {
        if (!antes.falhou && this.props.falhou && document.activeElement === this.area.current) this.botao.current.focus()
    }

    render() {
        const { nome, falhou, aviso, children } = this.props
        return (
            <section ref={this.area} tabIndex={-1} aria-label={nome}>
                {falhou && (
                    <div className='alert alert-warning'>
                        <p role='alert'>{aviso}</p>
                        <button type='button' ref={this.botao} className='btn btn-primary tentar-de-novo' onClick={this.tentar}>Tentar de novo</button>
                    </div>
                )}
                {children}
            </section>
        )
    }
}
/* Fim de AreaComFalha.jsx */

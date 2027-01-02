import '../common/template/dependencies'
import React, { Component } from 'react'
import axios from 'axios'
import { connect } from 'react-redux'
import { bindActionCreators } from 'redux'

import App from './App'
import Auth from '../auth/auth'
import { validateToken } from '../auth/authActions'

class AuthOrApp extends Component {
    componentDidMount() {
        this.conferir()
    }

    conferir() {
        if (this.props.auth.user) {
            this.props.validateToken(this.props.auth.user.token)
        }
    }

    render() {
        const { user, validToken, checkFailed } = this.props.auth
        if (user && validToken) {
            axios.defaults.headers.common['authorization'] = `Bearer ${user.token}`
            return <App>{this.props.children}</App>
        } else if (!user && !validToken) {
            return <Auth />
        } else {
            /* A API gratuita leva cerca de 1 min para acordar: a tela não pode ficar em branco */
            return (
                <main className="login-box">
                    <h1 className="login-logo"><b> My</b> Money</h1>
                    <div className="login-box-body">
                        {checkFailed ? (
                            <div role="alert">
                                <p>Não foi possível falar com o servidor. Seu acesso continua salvo.</p>
                                <button type="button" className="btn btn-primary tentar-de-novo" onClick={() => this.conferir()}>Tentar de novo</button>
                            </div>
                        ) : <p role="status">Conferindo seu acesso… Pode levar até 1 minuto.</p>}
                    </div>
                </main>
            )
        }
    }
}

const mapStateToProps = state => ({ auth: state.auth })
const mapDispatchToProps = dispatch => bindActionCreators({ validateToken }, dispatch)

export default connect(mapStateToProps, mapDispatchToProps)(AuthOrApp)
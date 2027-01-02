/* Menu lateral */
import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Menu from './Menu'

/* No celular, a página nova aparece inteira: fecha o menu e leva o foco ao título, que o leitor de tela lê.
   No computador a classe não existe, e nada muda */
function mostrarPagina() {
    if (!document.body.classList.contains('sidebar-open')) return
    document.body.classList.remove('sidebar-open')
    document.querySelector('#conteudo h1')?.focus({ preventScroll: true })
    /* Volta ao alto. Quem rola é uma moldura do AdminLTE, e não a janela: window.scrollTo não faria nada */
    document.querySelector('.main-header')?.scrollIntoView()
}

/* Esc fecha o menu do celular e devolve o foco ao botão. O menu da conta tem o próprio Esc */
function fecharComEsc(e) {
    if (e.key !== 'Escape' || !document.body.classList.contains('sidebar-open') || e.target.closest?.('.navbar-custom-menu .open')) return
    document.body.classList.remove('sidebar-open')
    document.querySelector('.sidebar-toggle')?.focus()
}

export default () => {
    const { pathname } = useLocation()
    /* Vale para o item do menu e para o Voltar do navegador */
    useEffect(mostrarPagina, [pathname])
    /* Na captura, antes do React: depois dele, o menu da conta já teria fechado, e o mesmo Esc fecharia os dois */
    useEffect(() => {
        document.addEventListener('keydown', fecharComEsc, true)
        return () => document.removeEventListener('keydown', fecharComEsc, true)
    }, [])
    /* O item da página atual não troca a rota */
    const aoEscolher = e => {
        if (e.target.closest('a')?.getAttribute('href') === `#${pathname}`) mostrarPagina()
    }
    return (
        <aside className='main-sidebar' aria-label='Menu principal'>
            <nav className='sidebar' onClick={aoEscolher}>
                <Menu />
            </nav>
        </aside>
    )
}
/* Fim de SideBar.jsx */

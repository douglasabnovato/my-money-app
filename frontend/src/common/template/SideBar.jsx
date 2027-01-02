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

export default () => {
    const { pathname } = useLocation()
    /* Vale para o item do menu e para o Voltar do navegador */
    useEffect(mostrarPagina, [pathname])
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

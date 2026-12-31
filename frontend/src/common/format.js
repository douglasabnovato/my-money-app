/* Formatação monetária em reais (pt-BR) */
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/* Menos de meio centavo vale zero: sem isto, a sobra da conta sairia como "-R$ 0,00" */
const semSobra = (n) => (Math.abs(n) < 0.005 ? 0 : n)

/* Converte número em "R$ 1.234,56" */
export function formatBRL(value) {
    return brl.format(semSobra(Number(value) || 0))
}
const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 })

/* Converte 0.25 em "25%" */
export function formatPercent(value) {
    return pct.format(Number(value) || 0)
}

/* Saldo e parte dos créditos que sobrou (taxa de poupança). Sem créditos, a taxa é null. */
export function consolidar(summary) {
    const credit = Number(summary && summary.credit) || 0
    const debt = Number(summary && summary.debt) || 0
    const saldo = semSobra(credit - debt)
    return { credit, debt, saldo, taxa: credit > 0 ? saldo / credit : null }
}

/* Lê o valor digitado com as mesmas regras da API: 1500.5, "1500,50", "1.500,50" e "1.500" (mil e quinhentos); o resto vale 0 */
export function lerValor(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0
    const texto = String(value ?? '').trim()
    if (/^\d{1,3}(\.\d{3})+$/.test(texto)) return Number(texto.replace(/\./g, ''))
    if (!texto.includes(',')) return Number(texto) || 0
    if (!/^\d{1,3}(\.\d{3})*,\d+$|^\d+,\d+$/.test(texto)) return 0
    return Number(texto.replace(/\./g, '').replace(',', '.'))
}
/* Fim de format.js */

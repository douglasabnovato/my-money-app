/* Valores que podem ter sido gravados mil vezes menores: antes da correção, "1.500" (ponto de milhar, sem centavos) virava 1,5 */

/* O erro só alcança de R$ 1,00 a R$ 999,99: "1.234.567" já era recusado, e o valor certo ficaria mil vezes maior.
   Não dá para saber pelo número: R$ 1,50 pode ser certo. Por isso a lista é para a pessoa conferir, e nada é corrigido sozinho */
function valoresSuspeitos(cycles) {
  const linhas = [];
  for (const c of cycles) {
    for (const [lista, tipo] of [["credits", "Crédito"], ["debts", "Débito"]]) {
      (c[lista] || []).forEach((item, i) => {
        if (!(item.value >= 1 && item.value < 1000)) return;
        /* O valor foi arredondado para centavos: "1.234" virou 1,23, e os três últimos algarismos não voltam exatos */
        linhas.push({ ciclo: c.name, mes: c.month, ano: c.year, tipo, linha: i + 1, nome: item.name, gravado: item.value, seriaCercaDe: Math.round(item.value * 1000) });
      });
    }
  }
  return linhas;
}

module.exports = { valoresSuspeitos };
/* Fim de suspeitos.js */

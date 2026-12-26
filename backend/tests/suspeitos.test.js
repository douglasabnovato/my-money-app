/* Valores antigos que podem ter sido gravados mil vezes menores */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { valoresSuspeitos } = require("../src/domain/suspeitos");

test("lista só o que o erro do ponto de milhar pode ter gravado, sem mexer no ciclo", () => {
  const ciclo = {
    name: "Janeiro", month: 1, year: 2026,
    credits: [{ name: "Salário", value: 1.5 }, { name: "Bônus", value: 1500 }],
    debts: [{ name: "Café", value: 0.99 }, { name: "Aluguel", value: 1.23 }, { name: "Limite", value: 1000 }],
  };
  const antes = JSON.stringify(ciclo);
  const linhas = valoresSuspeitos([ciclo, { name: "Vazio", month: 2, year: 2026 }]);
  assert.deepEqual(linhas.map((l) => [l.tipo, l.linha, l.nome, l.gravado, l.seriaCercaDe]), [
    ["Crédito", 1, "Salário", 1.5, 1500],
    ["Débito", 2, "Aluguel", 1.23, 1230],
  ]);
  assert.equal(JSON.stringify(ciclo), antes);
});
/* Fim de suspeitos.test.js */

/* Lista, sem alterar nada, os valores de um usuário que podem ter sido gravados mil vezes menores: npm run valores-suspeitos -- email@dominio.com */
require("dotenv").config();
const mongoose = require("mongoose");
const { loadConfig } = require("../src/config");
const { User, BillingCycle } = require("../src/models");
const { valoresSuspeitos } = require("../src/domain/suspeitos");

/* Só leitura: a correção é feita pela pessoa, na tela de editar o ciclo */
async function main() {
  const email = String(process.argv[2] || "").toLowerCase();
  if (!email) throw new Error("Informe o e-mail do usuário.");
  await mongoose.connect(loadConfig().mongoUri);
  try {
    const user = await User.findOne({ email });
    if (!user) throw new Error(`Usuário ${email} não encontrado.`);
    const linhas = valoresSuspeitos(await BillingCycle.find({ userId: user._id }).sort({ year: 1, month: 1 }).lean());
    if (linhas.length) console.table(linhas);
    console.log(`${linhas.length} valor(es) para conferir. Só é erro se foi digitado com ponto de milhar e sem centavos, como 1.500.`);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
/* Fim de listar-valores-suspeitos.js */

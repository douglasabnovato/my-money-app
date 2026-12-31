/* Contrato dos repositórios: o mesmo roteiro na memória e, com TEST_MONGODB_URI, no MongoDB */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createMemoryRepositories } = require("../src/repositories/memory");

const URI = process.env.TEST_MONGODB_URI || "";
const json = (v) => JSON.parse(JSON.stringify(v));

/* O teste apaga o banco que usa: só aceita um servidor desta máquina */
function exigirLocal(uri) {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(uri)) throw new Error("TEST_MONGODB_URI só aceita um MongoDB local.");
}

/* Percorre todas as operações que a API usa */
async function roteiro({ users, cycles }) {
  const ana = json(await users.create({ name: "Ana", email: "ana@empresa.test", password: "resumo-falso" }));
  const bia = json(await users.create({ name: "Bia", email: "bia@empresa.test", password: "resumo-falso" }));
  await assert.rejects(users.create({ name: "Outra", email: "ana@empresa.test", password: "x" }), (err) => err.code === 11000);
  const login = await users.findByEmailWithPassword("ana@empresa.test");
  assert.equal(login.password, "resumo-falso");
  assert.equal(String(login._id), ana._id);
  assert.equal(await users.findByEmailWithPassword("ninguem@empresa.test"), null);

  const dados = { name: "Setembro", month: 9, year: 2026, credits: [{ name: "Salário", value: 5000.1 }], debts: [{ name: "Aluguel", value: 1500.05, status: "PAGO" }] };
  const setembro = json(await cycles.create(ana._id, dados));
  await cycles.create(ana._id, { ...dados, name: "Outubro", month: 10 });
  await cycles.create(bia._id, { ...dados, name: "Da Bia" });

  assert.equal(await cycles.count(ana._id), 2);
  assert.deepEqual((await cycles.list(ana._id)).map((c) => c.name), ["Outubro", "Setembro"]);
  assert.deepEqual((await cycles.list(ana._id, { skip: 1, limit: 1 })).map((c) => c.name), ["Setembro"]);
  assert.deepEqual(await cycles.summary(ana._id), { credit: 10000.2, debt: 3000.1, balance: 7000.1 });

  assert.equal((await cycles.find(ana._id, setembro._id)).name, "Setembro");
  assert.equal(await cycles.find(bia._id, setembro._id), null);
  assert.equal(await cycles.find(ana._id, "id-invalido"), null);
  assert.equal(await cycles.find(ana._id, "abcdefghijkl"), null, "12 letras não são um id");

  const mudado = json(await cycles.update(ana._id, setembro._id, { ...dados, name: "Setembro revisto" }));
  assert.equal(mudado.name, "Setembro revisto", "a atualização devolve o ciclo já alterado");
  assert.equal(await cycles.update(bia._id, setembro._id, dados), null);
  assert.equal(await cycles.update(ana._id, "id-invalido", dados), null);

  assert.equal(await cycles.remove(bia._id, setembro._id), false);
  assert.equal(await cycles.remove(ana._id, "id-invalido"), false);
  assert.equal(await cycles.remove(ana._id, setembro._id), true);
  assert.equal(await cycles.count(ana._id), 1);
  assert.equal(await cycles.count(bia._id), 1);
}

test("contrato dos repositórios: memória", () => roteiro(createMemoryRepositories()));

test("contrato dos repositórios: MongoDB", { skip: URI || process.env.CI ? false : "sem TEST_MONGODB_URI" }, async () => {
  assert.ok(URI, "No CI, este teste não pode ser pulado: defina TEST_MONGODB_URI.");
  exigirLocal(URI);
  const { mongoose, User, BillingCycle } = require("../src/models");
  const { createMongoRepositories } = require("../src/repositories/mongo");
  await mongoose.connect(URI, { dbName: "mymoney_teste", serverSelectionTimeoutMS: 10000 });
  try {
    await mongoose.connection.dropDatabase();
    await Promise.all([User.createIndexes(), BillingCycle.createIndexes()]);
    const repos = createMongoRepositories();
    await roteiro(repos);
    const bia = await User.findOne({ email: "bia@empresa.test" });
    await assert.rejects(repos.cycles.create(String(bia._id), { name: "Mês impossível", month: 13, year: 2026 }), { name: "ValidationError" });
    const [ciclo] = await repos.cycles.list(String(bia._id));
    await assert.rejects(repos.cycles.update(String(bia._id), String(ciclo._id), { month: 13 }), { name: "ValidationError" });
    await BillingCycle.collection.insertOne({ name: "Antigo, sem dono", month: 1, year: 2020 });
    const posse = await BillingCycle.updateMany({ userId: { $exists: false } }, { $set: { userId: bia._id } });
    assert.equal(posse.modifiedCount, 1);
    await mongoose.connection.dropDatabase();
  } finally {
    await mongoose.disconnect();
  }
});
/* Fim de repositorios.test.js */

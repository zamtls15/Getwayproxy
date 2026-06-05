// All database reads and writes are here and nowhere else.
// To switch databases: change the Sequelize dialect and DATABASE_URL below.
// To add/change columns: edit models.js — sequelize.sync({ alter: true }) applies it on next start.

const { Sequelize } = require("sequelize");
const { defineModels } = require("./models");

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  dialectModule: require("pg"),
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

const { Token, EnvVar, Log } = defineModels(sequelize);

// Auto-migrate: creates or updates tables to match the schema on every start.
// alter: true safely adds new columns without dropping existing data.
async function syncDatabase() {
  await sequelize.sync({ alter: true });
  console.log("Database schema synced");
}

// ---- TOKENS ----
// To switch databases: replace Token.findAll/create/update/destroy calls with your ORM's equivalent.

async function getAllTokens() {
  const rows = await Token.findAll({ order: [["createdAt", "ASC"]] });
  return rows.map((r) => r.toJSON());
}

async function addToken(service, token, status) {
  const now = new Date().toISOString().split("T")[0];
  const [record] = await Token.upsert(
    { service, token, status, added: now, lastUsed: now },
    { returning: true }
  );
  return record.toJSON();
}

async function updateTokenStatus(service, status) {
  const record = await Token.findOne({ where: { service } });
  if (!record) return null;
  record.status = status;
  await record.save();
  return record.toJSON();
}

async function deleteToken(service) {
  await Token.destroy({ where: { service } });
}

// ---- ENV VARS ----
// To switch databases: replace EnvVar.findAll/create/update/destroy calls with your ORM's equivalent.

async function getAllEnvVars() {
  const rows = await EnvVar.findAll({ order: [["createdAt", "ASC"]] });
  return rows.map((r) => r.toJSON());
}

async function addEnvVar(name, value, status) {
  const now = new Date().toISOString().split("T")[0];
  const [record] = await EnvVar.upsert(
    { name, value, status, added: now },
    { returning: true }
  );
  return record.toJSON();
}

async function updateEnvVarStatus(name, status) {
  const record = await EnvVar.findOne({ where: { name } });
  if (!record) return null;
  record.status = status;
  await record.save();
  return record.toJSON();
}

async function deleteEnvVar(name) {
  await EnvVar.destroy({ where: { name } });
}

// ---- LOGS ----
// To switch databases: replace Log.create/findAll calls with your ORM's equivalent.

async function addLog(service, result, endpoint, calledBy) {
  const record = await Log.create({ service, result, endpoint, calledBy });
  return record.toJSON();
}

async function getLogs(limit) {
  const rows = await Log.findAll({
    order: [["timestamp", "DESC"]],
    limit,
  });
  return rows.map((r) => {
    const j = r.toJSON();
    return {
      service: j.service,
      result: j.result,
      endpoint: j.endpoint,
      calledBy: j.calledBy,
      timestamp: j.timestamp instanceof Date
        ? j.timestamp.toISOString()
        : j.timestamp,
    };
  });
}

module.exports = {
  syncDatabase,
  getAllTokens,
  addToken,
  updateTokenStatus,
  deleteToken,
  getAllEnvVars,
  addEnvVar,
  updateEnvVarStatus,
  deleteEnvVar,
  addLog,
  getLogs,
};

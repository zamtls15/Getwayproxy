const Database = require("@replit/database");
const db = new Database();

// TOKENS
// To switch databases: replace the db.get/set/delete calls below with your DB client's read/write/delete calls.
// Token keys follow the pattern: token:<service>

async function getAllTokens() {
  const keys = await db.list("token:");
  const entries = await Promise.all(keys.map((key) => db.get(key)));
  return entries.filter(Boolean);
}

async function addToken(service, token, status) {
  const key = `token:${service}`;
  const now = new Date().toISOString().split("T")[0];
  const record = {
    service,
    token,
    status,
    added: now,
    lastUsed: now,
  };
  await db.set(key, record);
  return record;
}

async function updateTokenStatus(service, status) {
  const key = `token:${service}`;
  const existing = await db.get(key);
  if (!existing) return null;
  existing.status = status;
  await db.set(key, existing);
  return existing;
}

async function deleteToken(service) {
  const key = `token:${service}`;
  await db.delete(key);
}

// ENV VARS
// To switch databases: replace the db.get/set/delete calls below with your DB client's read/write/delete calls.
// Env var keys follow the pattern: env:<name>

async function getAllEnvVars() {
  const keys = await db.list("env:");
  const entries = await Promise.all(keys.map((key) => db.get(key)));
  return entries.filter(Boolean);
}

async function addEnvVar(name, value, status) {
  const key = `env:${name}`;
  const now = new Date().toISOString().split("T")[0];
  const record = {
    name,
    value,
    status,
    added: now,
  };
  await db.set(key, record);
  return record;
}

async function updateEnvVarStatus(name, status) {
  const key = `env:${name}`;
  const existing = await db.get(key);
  if (!existing) return null;
  existing.status = status;
  await db.set(key, existing);
  return existing;
}

async function deleteEnvVar(name) {
  const key = `env:${name}`;
  await db.delete(key);
}

// LOGS
// To switch databases: replace the db.get/set/delete calls below with your DB client's read/write/delete calls.
// Log keys follow the pattern: log:<timestamp-ms>

async function addLog(service, result, endpoint, calledBy) {
  const timestamp = Date.now();
  const key = `log:${timestamp}`;
  const record = {
    service,
    result,
    endpoint,
    calledBy,
    timestamp: new Date(timestamp).toISOString(),
  };
  await db.set(key, record);
  return record;
}

async function getLogs(limit) {
  const keys = await db.list("log:");
  const sorted = keys.sort().reverse().slice(0, limit);
  const entries = await Promise.all(sorted.map((key) => db.get(key)));
  return entries.filter(Boolean);
}

module.exports = {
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

const { getAllTokens, addLog } = require("./db");

async function checkGateway(service, endpoint, calledBy) {
  const tokens = await getAllTokens();
  const match = tokens.find((t) => t.service === service);

  if (!match) {
    await addLog(service, "NOT_FOUND", endpoint, calledBy);
    return { allowed: false, reason: "Service not found", status: 404 };
  }

  if (match.status === "OFF") {
    await addLog(service, "BLOCKED", endpoint, calledBy);
    return { allowed: false, reason: "Service is OFF", status: 403 };
  }

  await addLog(service, "ALLOWED", endpoint, calledBy);
  return { allowed: true, token: match.token, status: 200 };
}

module.exports = { checkGateway };

const express = require("express");
const router = express.Router();
const {
  getAllTokens,
  addToken,
  updateTokenStatus,
  deleteToken,
  getAllEnvVars,
  addEnvVar,
  updateEnvVarStatus,
  deleteEnvVar,
  getLogs,
} = require("./db");
const { checkGateway } = require("./gateway");

// TOKENS

router.get("/tokens", async (req, res) => {
  try {
    const tokens = await getAllTokens();
    res.json(tokens);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/tokens", async (req, res) => {
  try {
    const { service, token, status } = req.body;
    if (!service || !token) {
      return res.status(400).json({ error: "service and token are required" });
    }
    const record = await addToken(service, token, status || "ON");
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/tokens/:service", async (req, res) => {
  try {
    const { service } = req.params;
    const { status } = req.body;
    if (!status || !["ON", "OFF"].includes(status)) {
      return res.status(400).json({ error: "status must be ON or OFF" });
    }
    const updated = await updateTokenStatus(service, status);
    if (!updated) {
      return res.status(404).json({ error: "Token not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/tokens/:service", async (req, res) => {
  try {
    const { service } = req.params;
    await deleteToken(service);
    res.json({ message: `Token for ${service} deleted` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ENV VARS

router.get("/env", async (req, res) => {
  try {
    const vars = await getAllEnvVars();
    res.json(vars);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/env", async (req, res) => {
  try {
    const { name, value, status } = req.body;
    if (!name || !value) {
      return res.status(400).json({ error: "name and value are required" });
    }
    const record = await addEnvVar(name, value, status || "ON");
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/env/:name", async (req, res) => {
  try {
    const { name } = req.params;
    const { status } = req.body;
    if (!status || !["ON", "OFF"].includes(status)) {
      return res.status(400).json({ error: "status must be ON or OFF" });
    }
    const updated = await updateEnvVarStatus(name, status);
    if (!updated) {
      return res.status(404).json({ error: "Env var not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/env/:name", async (req, res) => {
  try {
    const { name } = req.params;
    await deleteEnvVar(name);
    res.json({ message: `Env var ${name} deleted` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GATEWAY

router.get("/gateway/:service", async (req, res) => {
  try {
    const { service } = req.params;
    const endpoint = `/api/gateway/${service}`;
    const calledBy = req.headers["x-called-by"] || req.ip || "unknown";
    const result = await checkGateway(service, endpoint, calledBy);
    res.status(result.status).json(
      result.allowed
        ? { allowed: true, token: result.token }
        : { allowed: false, reason: result.reason }
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGS

router.get("/logs", async (req, res) => {
  try {
    const logs = await getLogs(50);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

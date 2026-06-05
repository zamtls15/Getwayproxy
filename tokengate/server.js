const express = require("express");
const path = require("path");
const routes = require("./routes");
const { syncDatabase } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", routes);

syncDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`TokenGate running on port ${PORT}`);
      console.log(`Gateway endpoint: /api/gateway/:service`);
    });
  })
  .catch((err) => {
    console.error("Failed to sync database:", err);
    process.exit(1);
  });

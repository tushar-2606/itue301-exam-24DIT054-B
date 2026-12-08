require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");

const app = express();
const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

app.use(express.json());

async function startServer() {
  await connectDB();

  const server = app.listen(port, () => {
    console.log(`SwiftParcel backend listening on port ${port}.`);
  });

  server.on("error", (error) => {
    console.error(`Server failed to listen (${error.code || "UnknownError"}).`);
    process.exitCode = 1;
  });

  return server;
}

if (require.main === module) {
  startServer().catch(() => {
    console.error("Server startup stopped because the database is unavailable.");
    process.exit(1);
  });
}

module.exports = { app, startServer };
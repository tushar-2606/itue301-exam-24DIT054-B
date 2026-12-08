require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");
const requestLogger = require("./middleware/requestLogger");
require("./listeners/notificationListener");

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

app.use(requestLogger);
app.use(express.json());
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = 500;
  let message = "An unexpected server error occurred.";

  if (error.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((validationError) => validationError.message)
      .join(" ");
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "A record with that unique value already exists.";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "A supplied ID or field value is invalid.";
  } else if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Request body contains invalid JSON.";
  }

  const requestPath = req.originalUrl.split("?")[0];
  console.error(
    `[ERROR] ${error.name || "Error"} ${req.method} ${requestPath}`
  );

  return res.status(statusCode).json({
    success: false,
    message,
  });
});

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
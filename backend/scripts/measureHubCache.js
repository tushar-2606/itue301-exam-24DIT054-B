require("dotenv").config();

const { performance } = require("node:perf_hooks");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { app } = require("../server");
const { cache, operationalHubsCacheKey } = require("../config/cache");

async function measureRequest(url, expectedCacheStatus) {
  const startedAt = performance.now();
  const response = await fetch(url);
  const hubsResponse = await response.json();
  const responseTimeMs = performance.now() - startedAt;
  const cacheStatus = response.headers.get("X-Cache");

  if (!response.ok) {
    throw new Error(`Hub request returned HTTP ${response.status}.`);
  }

  if (cacheStatus !== expectedCacheStatus) {
    throw new Error(
      `Expected X-Cache ${expectedCacheStatus}, received ${cacheStatus}.`
    );
  }

  if (!Array.isArray(hubsResponse.data?.hubs)) {
    throw new Error("Hub response did not contain a hubs array.");
  }

  return { cacheStatus, responseTimeMs };
}

async function startTemporaryServer() {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
    server.once("error", reject);
  });
}

async function measureCachePerformance() {
  let server;

  try {
    await connectDB();
    server = await startTemporaryServer();
    const url = `http://127.0.0.1:${server.address().port}/api/v1/hubs`;
    const results = [];

    for (let requestNumber = 1; requestNumber <= 3; requestNumber += 1) {
      cache.del(operationalHubsCacheKey);
      results.push({
        requestNumber,
        ...(await measureRequest(url, "MISS")),
      });

      if (requestNumber === 1) {
        const cacheExpiresAt = cache.getTtl(operationalHubsCacheKey);
        const remainingTtlMs = cacheExpiresAt - Date.now();

        if (
          typeof cacheExpiresAt !== "number" ||
          remainingTtlMs < 59_000 ||
          remainingTtlMs > 60_000
        ) {
          throw new Error("Operational hub cache TTL is not 60 seconds.");
        }

        console.log("Operational hub cache TTL: 60 seconds.");
      }
    }

    for (let requestNumber = 4; requestNumber <= 6; requestNumber += 1) {
      results.push({
        requestNumber,
        ...(await measureRequest(url, "HIT")),
      });
    }

    console.log("Request | Cache Status | Response Time");
    for (const result of results) {
      console.log(
        `${result.requestNumber} | ${result.cacheStatus} | ${result.responseTimeMs.toFixed(2)} ms`
      );
    }

    const missResults = results.filter(
      (result) => result.cacheStatus === "MISS"
    );
    const hitResults = results.filter(
      (result) => result.cacheStatus === "HIT"
    );
    const average = (requests) =>
      requests.reduce((total, result) => total + result.responseTimeMs, 0) /
      requests.length;

    console.log(`Average MISS: ${average(missResults).toFixed(2)} ms`);
    console.log(`Average HIT: ${average(hitResults).toFixed(2)} ms`);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

measureCachePerformance().catch((error) => {
  console.error(`Cache measurement failed (${error.name || "UnknownError"}).`);
  process.exitCode = 1;
});

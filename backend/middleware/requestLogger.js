function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();
  const requestPath = req.originalUrl.split("?")[0];

  res.on("finish", () => {
    const elapsedMilliseconds =
      Number(process.hrtime.bigint() - startedAt) / 1_000_000;

    console.log(
      `[${req.method}] ${requestPath} ${res.statusCode} ${elapsedMilliseconds.toFixed(2)}ms`
    );
  });

  next();
}

module.exports = requestLogger;
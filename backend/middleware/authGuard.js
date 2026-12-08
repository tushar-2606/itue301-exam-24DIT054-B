const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

function authGuard(req, res, next) {
  const authorizationHeader = req.get("Authorization");
  const match = authorizationHeader?.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: "A valid Bearer token is required.",
    });
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error("JWT_SECRET is not configured."));
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload !== "object" ||
      typeof payload.id !== "string" ||
      !mongoose.isObjectIdOrHexString(payload.id) ||
      typeof payload.role !== "string"
    ) {
      return res.status(401).json({
        success: false,
        message: "The authentication token is invalid.",
      });
    }

    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (_error) {
    return res.status(401).json({
      success: false,
      message: "The authentication token is invalid or expired.",
    });
  }
}

module.exports = authGuard;
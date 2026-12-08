const mongoose = require("mongoose");

function validateParcel(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({
      success: false,
      message: "A parcel request body is required.",
    });
  }

  const { destinationCity, weightKg, serviceType, originHubId } = body;

  if (typeof destinationCity !== "string" || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: "Destination city is required.",
    });
  }

  if (
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg < 0.1 ||
    weightKg > 30
  ) {
    return res.status(400).json({
      success: false,
      message: "Weight must be a number between 0.1 and 30 kg.",
    });
  }

  if (!["standard", "express"].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "Service type must be standard or express.",
    });
  }

  if (
    typeof originHubId !== "string" ||
    !mongoose.isObjectIdOrHexString(originHubId)
  ) {
    return res.status(400).json({
      success: false,
      message: "A valid origin hub ID is required.",
    });
  }

  return next();
}

module.exports = validateParcel;
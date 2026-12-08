const express = require("express");
const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const { cache, operationalHubsCacheKey } = require("../config/cache");

const router = express.Router();
const permittedFields = ["name", "city", "pincode", "isOperational"];

router.get("/", async (req, res, next) => {
  try {
    const cachedHubs = cache.get(operationalHubsCacheKey);

    if (cachedHubs !== undefined) {
      return res
        .set("X-Cache", "HIT")
        .status(200)
        .json({
          success: true,
          message: "Operational hubs retrieved successfully.",
          data: { hubs: cachedHubs },
        });
    }

    const hubs = await Hub.find({ isOperational: true })
      .select("-__v")
      .sort({ city: 1, name: 1 })
      .lean();

    cache.set(operationalHubsCacheKey, hubs);

    return res
      .set("X-Cache", "MISS")
      .status(200)
      .json({
        success: true,
        message: "Operational hubs retrieved successfully.",
        data: { hubs },
      });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hub ID.",
      });
    }

    const updates = req.body;

    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        message: "A hub update body is required.",
      });
    }

    const updateFields = Object.keys(updates);

    if (
      updateFields.length === 0 ||
      updateFields.some((field) => !permittedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide only permitted hub fields to update.",
      });
    }

    for (const field of ["name", "city"]) {
      if (
        Object.hasOwn(updates, field) &&
        (typeof updates[field] !== "string" || !updates[field].trim())
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a non-empty string.`,
        });
      }
    }

    if (
      Object.hasOwn(updates, "pincode") &&
      (typeof updates.pincode !== "string" ||
        !/^\d{6}$/.test(updates.pincode))
    ) {
      return res.status(400).json({
        success: false,
        message: "Pincode must contain exactly 6 digits.",
      });
    }

    if (
      Object.hasOwn(updates, "isOperational") &&
      typeof updates.isOperational !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isOperational must be a boolean.",
      });
    }

    const hub = await Hub.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    ).select("-__v");

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found.",
      });
    }

    cache.del(operationalHubsCacheKey);

    return res.status(200).json({
      success: true,
      message: "Hub updated successfully.",
      data: { hub },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
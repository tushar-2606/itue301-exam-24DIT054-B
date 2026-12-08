const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");
const Parcel = require("../models/Parcel");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");
const parcelEvents = require("../events/parcelEvents");

const router = express.Router();
const statusFlow = [
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
];

function sendInvalidId(res, resourceName) {
  return res.status(400).json({
    success: false,
    message: `Invalid ${resourceName} ID.`,
  });
}

router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const { destinationCity, weightKg, serviceType, originHubId } = req.body;
      const originHub = await Hub.findOne({
        _id: originHubId,
        isOperational: true,
      }).select("_id");

      if (!originHub) {
        return res.status(400).json({
          success: false,
          message: "Origin hub does not exist or is not operational.",
        });
      }

      const customer = await Customer.findById(req.user.id).select("email");

      if (!customer) {
        return res.status(401).json({
          success: false,
          message: "The authenticated customer no longer exists.",
        });
      }

      const multiplier = serviceType === "express" ? 1.5 : 1;
      const charge = Math.round((50 + 20 * weightKg) * multiplier);
      const trackingId = `SP${Date.now()}${crypto
        .randomBytes(6)
        .toString("hex")
        .toUpperCase()}`;

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId: originHub._id,
        destinationCity: destinationCity.trim(),
        weightKg,
        serviceType,
        charge,
      });

      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        customerEmail: customer.email,
      });

      return res.status(201).json({
        success: true,
        message: "Parcel booked successfully.",
        data: {
          trackingId: parcel.trackingId,
          parcel,
        },
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city pincode")
      .select("-__v")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Your parcels were retrieved successfully.",
      data: { parcels },
    });
  } catch (error) {
    return next(error);
  }
});

router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return sendInvalidId(res, "parcel");
      }

      const parcel = await Parcel.findById(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found.",
        });
      }

      if (parcel.customerId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You can cancel only your own parcels.",
        });
      }

      if (parcel.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: "Only booked parcels can be cancelled.",
        });
      }

      const cancelledParcel = await Parcel.findOneAndUpdate(
        {
          _id: parcel._id,
          customerId: req.user.id,
          status: "booked",
        },
        { $set: { status: "cancelled" } },
        { returnDocument: "after", runValidators: true }
      ).select("-__v");

      if (!cancelledParcel) {
        return res.status(400).json({
          success: false,
          message: "Parcel can no longer be cancelled.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Parcel cancelled successfully.",
        data: { parcel: cancelledParcel },
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return sendInvalidId(res, "parcel");
      }

      const { status } = req.body || {};

      if (typeof status !== "string" || !statusFlow.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Provide a valid next parcel status.",
        });
      }

      const parcel = await Parcel.findById(req.params.id);

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found.",
        });
      }

      const currentStatusIndex = statusFlow.indexOf(parcel.status);
      const requestedStatusIndex = statusFlow.indexOf(status);

      if (
        currentStatusIndex < 0 ||
        currentStatusIndex === statusFlow.length - 1 ||
        requestedStatusIndex !== currentStatusIndex + 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Parcel status must move forward by one step.",
        });
      }

      const updatedParcel = await Parcel.findOneAndUpdate(
        { _id: parcel._id, status: parcel.status },
        { $set: { status } },
        { returnDocument: "after", runValidators: true }
      ).select("-__v");

      if (!updatedParcel) {
        return res.status(400).json({
          success: false,
          message: "Parcel status changed before this update could be applied.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Parcel status updated successfully.",
        data: { parcel: updatedParcel },
      });
    } catch (error) {
      return next(error);
    }
  }
);

module.exports = router;
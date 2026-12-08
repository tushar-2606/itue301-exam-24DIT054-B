const path = require("path");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Hub = require("../models/Hub");

const hubs = [
  {
    name: "SwiftParcel Demo - Ahmedabad Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "SwiftParcel Demo - Surat Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: true,
  },
  {
    name: "SwiftParcel Demo - Vadodara Hub",
    city: "Vadodara",
    pincode: "390001",
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    for (const hub of hubs) {
      await Hub.updateOne(
        { name: hub.name, city: hub.city, pincode: hub.pincode },
        { $set: hub },
        { upsert: true, runValidators: true }
      );
    }

    const seededHubs = await Hub.find({
      $or: hubs.map(({ name, city, pincode }) => ({ name, city, pincode })),
    })
      .select("name city pincode isOperational -_id")
      .lean();

    const activeCount = seededHubs.filter((hub) => hub.isOperational).length;
    const inactiveCount = seededHubs.filter(
      (hub) => !hub.isOperational
    ).length;

    if (seededHubs.length !== 3 || activeCount !== 2 || inactiveCount !== 1) {
      throw new Error("Seed verification did not find two active and one inactive hub.");
    }

    console.log("Verified 3 seed hubs: 2 active and 1 inactive.");
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedHubs().catch((error) => {
  console.error(`Hub seeding failed (${error.name || "UnknownError"}).`);
  process.exitCode = 1;
});

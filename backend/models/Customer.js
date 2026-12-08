const mongoose = require("mongoose");

function removePassword(_document, returnedObject) {
  delete returnedObject.password;
  return returnedObject;
}

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Customer name is required."],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ["customer", "agent", "admin"],
      default: "customer",
    },
  },
  {
    timestamps: true,
    collection: "Customer",
  }
);

customerSchema.set("toJSON", { transform: removePassword });
customerSchema.set("toObject", { transform: removePassword });

module.exports = mongoose.model("Customer", customerSchema);
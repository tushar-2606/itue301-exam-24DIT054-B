const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

const router = express.Router();
const passwordRounds = 10;

function getPublicCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password ||
      (phone !== undefined && typeof phone !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    const passwordHash = await bcrypt.hash(password, passwordRounds);
    const customer = await Customer.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: passwordHash,
      phone,
      role: "customer",
    });

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      data: { customer: getPublicCustomer(customer) },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!customer || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("JWT_SECRET is not configured."));
    }

    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h", algorithm: "HS256" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        token,
        customer: getPublicCustomer(customer),
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
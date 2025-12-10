const express = require("express");
const User = require("../models/user.model");
const Appointment = require("../models/appointment.model");
const Prescription = require("../models/prescription.model");

const router = express.Router();

// /patient

// Create a new patient
router.post("/", async (req, res) => {
    try {
        const { name, email, age, password } = req.body;

        // Basic validation
        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({ message: "Name is required" });
        }
        if (!email || typeof email !== "string" || !email.includes("@")) {
            return res.status(400).json({ message: "Valid email is required" });
        }
        if (age !== undefined && (typeof +age !== "number" || +age < 0)) {
            return res.status(400).json({ message: "Age must be a non-negative number" });
        }
        if (!password || typeof password !== "string" || password.length < 6) {
            return res.status(400).json({ message: "Password is required and must be at least 6 characters" });
        }

        // Ensure email is unique
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({ message: "Email already in use" });
        }

        const newUser = new User({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            age: +age,
            password,
            role: "patient",
        });

        await newUser.save();

        return res.status(201).json({ user: newUser });
    } catch (err) {
        console.error("Create patient error:", err);
        return res.status(500).json({ message: err.message || "Internal Server Error" });
    }
});

// Get a patient by id
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // Find the patient (role = "patient")
        const patient = await User.findOne({ _id: id, role: "patient" });
        if (!patient) {
            return res.status(404).json({ message: "Patient not found" });
        }

        return res.status(200).json({
            patient
        });
    } catch (error) {
        console.error("Error fetching patient:", error);
        res.status(500).json({ message: "Patient not found" });
    }
});

module.exports = router;

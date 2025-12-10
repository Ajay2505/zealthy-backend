const express = require("express");
const User = require("../models/user.model");
const Appointment = require("../models/appointment.model");
const { APPOINTMENT_REPEAT_TYPES } = require("../helpers/constants");

const router = express.Router();

// /appointments

// Get all appointments for a patient
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { skip = 0, limit = 10 } = req.query;

        const patient = await User.findById(id).select("role");
        if (!patient || patient.role !== "patient") {
            return res.status(404).json({ message: "Patient not found" });
        }

        const [appointments, count] = await Promise.all([
            Appointment.find({ patient: id })
                .sort({ datetime: -1 })
                .skip(skip)
                .limit(limit),
            Appointment.countDocuments({ patient: id }),
        ]);

        return res.status(200).json({ appointments, count });
    } catch (error) {
        console.error("Error fetching patient:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Create appointment
router.post("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { datetime, provider, repeat } = req.body;

        // Validate patient existence
        const patient = await User.findById(id).select("role");
        if (!patient || patient.role !== "patient") {
            return res.status(404).json({ message: "Patient not found" });
        }

        // Validate body fields
        if (!datetime || !provider) {
            return res.status(400).json({ message: "datetime and provider are required" });
        }

        if (repeat && !APPOINTMENT_REPEAT_TYPES.includes(repeat)) {
            return res.status(400).json({
                message: `Invalid repeat value. Must be one of: ${APPOINTMENT_REPEAT_TYPES.join(", ")}`,
            });
        }

        // Create and save appointment
        const newAppointment = new Appointment({
            patient: id,
            datetime,
            provider,
            repeat: repeat || "none",
        });

        await newAppointment.validate(); // Run Mongoose schema validation explicitly
        await newAppointment.save();

        return res.status(201).json({ appointment: newAppointment, message: "Appointment created successfully" });
    } catch (error) {
        console.error("Error creating appointment:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

// Update appointment
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { datetime, provider, repeat } = req.body;

        // Validate input
        const updateData = {};
        if (datetime) updateData.datetime = datetime;
        if (provider) updateData.provider = provider;
        if (repeat) {
            if (!APPOINTMENT_REPEAT_TYPES.includes(repeat)) {
                return res.status(400).json({
                    message: `Invalid repeat value. Must be one of: ${APPOINTMENT_REPEAT_TYPES.join(", ")}`,
                });
            }
            updateData.repeat = repeat;
        }

        // Update appointment
        const updatedAppointment = await Appointment.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedAppointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        return res.status(200).json({ appointment: updatedAppointment, message: "Appointment updated successfully" });
    } catch (error) {
        console.error("Error updating appointment:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
});

// Delete appointment
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const deletedAppointment = await Appointment.findByIdAndDelete(id);
        if (!deletedAppointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        return res.status(200).json({ message: "Appointment deleted successfully" });
    } catch (error) {
        console.error("Error deleting appointment:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

module.exports = router;

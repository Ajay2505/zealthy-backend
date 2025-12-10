const express = require("express");
const User = require("../models/user.model");
const Prescription = require("../models/prescription.model");
const {
    MEDICATIONS,
    DOSAGES,
    PRESCRIPTION_SCHEDULES,
} = require("../helpers/constants");

const router = express.Router();

// /prescriptions

// Get all prescriptions for a patient
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { skip = 0, limit = 10 } = req.query;

        const patient = await User.findById(id).select("role");
        if (!patient || patient.role !== "patient") {
            return res.status(404).json({ message: "Patient not found" });
        }

        const [prescriptions, count] = await Promise.all([
            Prescription.find({ patient: id })
                .sort({ createdAt: -1 })
                .skip(Number(skip))
                .limit(Number(limit)),
            Prescription.countDocuments({ patient: id }),
        ]);

        return res.status(200).json({ prescriptions, count });
    } catch (error) {
        console.error("Error fetching prescriptions:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Create prescription
router.post("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { medication, dosage, quantity, refill_on, refill_schedule } = req.body;

        // Validate patient existence
        const patient = await User.findById(id).select("role");
        if (!patient || patient.role !== "patient") {
            return res.status(404).json({ message: "Patient not found" });
        }

        // Basic body validation
        if (!medication || !dosage || !quantity || !refill_on) {
            return res.status(400).json({
                message: "medication, dosage, quantity, and refill_on are required",
            });
        }

        // Enum validations
        if (!MEDICATIONS.includes(medication)) {
            return res
                .status(400)
                .json({ message: `Invalid medication. Must be one of: ${MEDICATIONS.join(", ")}` });
        }

        if (!DOSAGES.includes(dosage)) {
            return res
                .status(400)
                .json({ message: `Invalid dosage. Must be one of: ${DOSAGES.join(", ")}` });
        }

        if (refill_schedule && !PRESCRIPTION_SCHEDULES.includes(refill_schedule)) {
            return res.status(400).json({
                message: `Invalid refill_schedule. Must be one of: ${PRESCRIPTION_SCHEDULES.join(", ")}`,
            });
        }

        // Create and save prescription
        const newPrescription = new Prescription({
            patient: id,
            medication,
            dosage,
            quantity,
            refill_on,
            refill_schedule: refill_schedule || "none",
        });

        await newPrescription.validate();
        await newPrescription.save();

        return res.status(201).json({ message: "Prescription created successfully" });
    } catch (error) {
        console.error("Error creating prescription:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Update prescription
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { medication, dosage, quantity, refill_on, refill_schedule } = req.body;

        const updateData = {};
        if (medication) {
            if (!MEDICATIONS.includes(medication)) {
                return res.status(400).json({
                    message: `Invalid medication. Must be one of: ${MEDICATIONS.join(", ")}`,
                });
            }
            updateData.medication = medication;
        }

        if (dosage) {
            if (!DOSAGES.includes(dosage)) {
                return res.status(400).json({
                    message: `Invalid dosage. Must be one of: ${DOSAGES.join(", ")}`,
                });
            }
            updateData.dosage = dosage;
        }

        if (quantity !== undefined) updateData.quantity = quantity;
        if (refill_on) updateData.refill_on = refill_on;

        if (refill_schedule) {
            if (!PRESCRIPTION_SCHEDULES.includes(refill_schedule)) {
                return res.status(400).json({
                    message: `Invalid refill_schedule. Must be one of: ${PRESCRIPTION_SCHEDULES.join(", ")}`,
                });
            }
            updateData.refill_schedule = refill_schedule;
        }

        const updatedPrescription = await Prescription.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedPrescription) {
            return res.status(404).json({ message: "Prescription not found" });
        }

        return res.status(200).json({ message: "Prescription updated successfully" });
    } catch (error) {
        console.error("Error updating prescription:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Delete prescription
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const deletedPrescription = await Prescription.findByIdAndDelete(id);
        if (!deletedPrescription) {
            return res.status(404).json({ message: "Prescription not found" });
        }

        return res.status(200).json({ message: "Prescription deleted successfully" });
    } catch (error) {
        console.error("Error deleting prescription:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

module.exports = router;

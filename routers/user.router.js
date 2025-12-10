const express = require("express");
const { verifyToken } = require("../helpers/jwt");
const Appointment = require("../models/appointment.model");
const Prescription = require("../models/prescription.model");
const router = express.Router();

// Route /user

router.get("/dashboard", verifyToken, async (req, res) => {
    try {
        const user = req.user;
        const userId = user._id;

        // Upcoming appointments within next 7 days
        const now = new Date();
        const sevenDaysLater = new Date();
        sevenDaysLater.setDate(now.getDate() + 7);

        const [
            appointments,
            totalAppointments,
            prescriptions,
            totalPrescriptions
        ] = await Promise.all([
            Appointment.find({
                patient: userId,
                datetime: { $gte: now, $lte: sevenDaysLater }
            })
                .sort({ datetime: 1 })
                .limit(5)
                .lean(),

            Appointment.countDocuments({
                patient: userId
            }),

            Prescription.find({ patient: userId })
                .sort({ refill_on: 1 })
                .limit(5)
                .lean(),

            Prescription.countDocuments({ patient: userId })
        ]);

        return res.status(200).json({ appointments, prescriptions, totalAppointments, totalPrescriptions });
    } catch (err) {
        console.error("User dashboard error", err);
        return res.status(500).json({ message: err.message || "Internal server error" });
    }
});

module.exports = router;

const express = require("express");
const User = require("../models/user.model");
const Appointment = require("../models/appointment.model");
const Prescription = require("../models/prescription.model");

const router = express.Router();

// /admin

router.get("/dashboard", async (req, res) => {
    try {
        // --- Parse query params ---
        const {
            skip = 0,
            limit = 10,
            sort = "name",
            search = "",
        } = req.query;

        const query = {
            role: "patient",
            ...(search
                ? {
                    $or: [
                        { name: { $regex: search, $options: "i" } },
                        { email: { $regex: search, $options: "i" } }
                    ],
                }
                : {}),
        };

        // --- Fetch patients ---
        const patients = await User.find(query)
            .skip(Number(skip))
            .limit(Number(limit))
            .sort({ [sort]: 1 })
            .select("_id name email age");

        const patientIds = patients.map((p) => p._id);

        // --- Fetch next appointments ---
        const appointments = await Appointment.aggregate([
            {
                $match: {
                    patient: { $in: patientIds },
                    datetime: { $gte: new Date() },
                },
            },
            { $sort: { datetime: 1 } },
            {
                $group: {
                    _id: "$patient",
                    nextAppointment: { $first: "$$ROOT" },
                },
            },
        ]);

        // --- Fetch prescriptions ---
        const prescriptions = await Prescription.aggregate([
            { $match: { patient: { $in: patientIds } } },
            {
                $group: {
                    _id: "$patient",
                    prescriptions: { $push: "$$ROOT" },
                },
            },
        ]);

        // --- Merge data ---
        const dashboardData = patients.map((p) => {
            const appointment = appointments.find((a) =>
                a._id.equals(p._id)
            );
            const prescription = prescriptions.find((r) =>
                r._id.equals(p._id)
            );

            return {
                ...p.toObject(),
                nextAppointment: appointment?.nextAppointment || null,
                prescriptions: prescription?.prescriptions || [],
            };
        });

        const totalCount = await User.countDocuments(query);

        return res.status(200).json({
            totalCount,
            data: dashboardData,
        });
    } catch (err) {
        console.error("Admin dashboard error:", err);
        res.status(500).json({ message: err.message || "Internal Server Error" });
    }
});

module.exports = router;

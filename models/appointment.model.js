const mongoose = require("mongoose");
const { APPOINTMENT_REPEAT_TYPES } = require("../helpers/constants");

const appointmentSchema = new mongoose.Schema(
    {
        patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        provider: { type: String, required: true },
        datetime: { type: Date, required: true },
        repeat: {
            type: String,
            enum: APPOINTMENT_REPEAT_TYPES,
            default: "none",
        },
    },
    { timestamps: true }
);

module.exports =
    mongoose.models.Appointment ||
    mongoose.model("Appointment", appointmentSchema);

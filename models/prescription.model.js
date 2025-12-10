const mongoose = require('mongoose');
const { MEDICATIONS, DOSAGES, PRESCRIPTION_SCHEDULES } = require('../helpers/constants');

const prescriptionSchema = new mongoose.Schema({
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medication: { type: String, enum: MEDICATIONS, required: true },
    dosage: { type: String, enum: DOSAGES, required: true },
    quantity: { type: Number, required: true },
    refill_on: { type: Date, required: true },
    refill_schedule: {
        type: String,
        enum: PRESCRIPTION_SCHEDULES,
        default: 'none',
    },
}, { timestamps: true });

module.exports = mongoose.models.Prescription || mongoose.model('Prescription', prescriptionSchema);

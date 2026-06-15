const mongoose = require('mongoose');

const admissionSchema = mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ward: { type: String, required: true },
  bed: { type: mongoose.Schema.Types.ObjectId, ref: 'Bed' },
  status: { type: String, default: 'Admitted', enum: ['Admitted', 'Discharged', 'Transferred'] },
  type: { type: String, default: 'General', enum: ['General', 'Emergency', 'ICU', 'Maternity'] },
  admissionDate: { type: Date, default: Date.now },
  dischargeDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Admission', admissionSchema);

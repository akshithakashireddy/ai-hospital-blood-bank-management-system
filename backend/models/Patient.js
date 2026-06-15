const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  condition: { type: String, required: true },
  ward: { type: String, enum: ['ICU', 'General', 'OPD'], default: 'General' },
  status: { type: String, enum: ['Stable', 'Critical', 'Recovering'], default: 'Stable' },
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  admissionDate: { type: Date, default: Date.now },
  riskScore: { type: Number, default: 0 },
  riskLevel: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
  vitals: {
    heartRate: { type: Number },
    oxygenLevel: { type: Number },
    bloodPressure: { type: String },
    temperature: { type: Number }
  }
}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);

const mongoose = require('mongoose');

const emergencySchema = mongoose.Schema({
  patientName: { type: String, required: true },
  severity: { type: String, required: true, enum: ['Critical', 'High', 'Moderate', 'Low'] },
  status: { type: String, default: 'Active', enum: ['Active', 'Resolved', 'Transferred'] },
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ambulance: { type: mongoose.Schema.Types.ObjectId, ref: 'Ambulance' },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Emergency', emergencySchema);

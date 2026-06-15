const mongoose = require('mongoose');

const labTestSchema = mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  testType: { type: String, required: true },
  status: { type: String, default: 'Pending', enum: ['Pending', 'Completed', 'Critical'] },
  result: { type: String },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('LabTest', labTestSchema);

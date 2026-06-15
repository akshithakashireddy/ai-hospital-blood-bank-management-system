const mongoose = require('mongoose');

const visitorSchema = mongoose.Schema({
  visitorName: { type: String, required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  checkIn: { type: Date, default: Date.now },
  checkOut: { type: Date },
  status: { type: String, default: 'Active', enum: ['Active', 'CheckedOut'] }
}, { timestamps: true });

module.exports = mongoose.model('Visitor', visitorSchema);

const mongoose = require('mongoose');

const bedSchema = mongoose.Schema({
  bedNumber: { type: String, required: true, unique: true },
  ward: { type: String, required: true },
  type: { type: String, default: 'General', enum: ['General', 'ICU', 'Emergency', 'Pediatric'] },
  status: { type: String, default: 'Available', enum: ['Available', 'Occupied', 'Maintenance'] },
  assignedPatient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' }
}, { timestamps: true });

module.exports = mongoose.model('Bed', bedSchema);

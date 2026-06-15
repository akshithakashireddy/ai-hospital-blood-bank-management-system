const mongoose = require('mongoose');

const equipmentSchema = mongoose.Schema({
  name: { type: String, required: true },
  department: { type: String, required: true },
  status: { type: String, default: 'Operational', enum: ['Operational', 'Maintenance', 'Retired'] },
  lastMaintenance: { type: Date },
  nextMaintenance: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Equipment', equipmentSchema);

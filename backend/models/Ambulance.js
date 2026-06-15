const mongoose = require('mongoose');

const ambulanceSchema = new mongoose.Schema({
  plateNumber: { type: String, required: true, unique: true },
  status: { type: String, enum: ['Active', 'Maintenance', 'Stationed'], default: 'Stationed' },
  driverName: { type: String },
  contactNumber: { type: String },
  location: { type: String, default: 'Hospital Main Gate' },
  lastService: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Ambulance', ambulanceSchema);

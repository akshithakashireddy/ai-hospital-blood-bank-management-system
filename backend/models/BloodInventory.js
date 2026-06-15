const mongoose = require('mongoose');

const bloodInventorySchema = new mongoose.Schema({
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], required: true, unique: true },
  unitsAvailable: { type: Number, default: 0 },
  threshold: { type: Number, default: 5 }, // Minimum units before low stock alert
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('BloodInventory', bloodInventorySchema);

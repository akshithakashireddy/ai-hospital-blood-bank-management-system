const mongoose = require('mongoose');

const medicineSchema = mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  threshold: { type: Number, default: 20 },
  expiryDate: { type: Date, required: true },
  supplier: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Medicine', medicineSchema);

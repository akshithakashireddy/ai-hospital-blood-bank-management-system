const mongoose = require('mongoose');

const invoiceSchema = mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  invoiceNumber: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
  status: { type: String, default: 'Pending', enum: ['Pending', 'Paid', 'Claimed'] },
  insuranceProvider: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);

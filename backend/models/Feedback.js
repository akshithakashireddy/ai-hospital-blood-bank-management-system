const mongoose = require('mongoose');

const feedbackSchema = mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String },
  status: { type: String, default: 'New', enum: ['New', 'Responded'] },
  response: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);

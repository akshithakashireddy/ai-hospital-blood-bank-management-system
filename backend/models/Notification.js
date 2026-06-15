const mongoose = require('mongoose');

const notificationSchema = mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  category: { type: String, enum: ['System', 'Alert', 'Message', 'Task'], default: 'System' },
  read: { type: Boolean, default: false },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // Optional: target specific user
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);

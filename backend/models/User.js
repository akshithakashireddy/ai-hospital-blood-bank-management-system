const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'Doctor', 'Patient', 'Nurse', 'Staff'], default: 'Patient' },
  // Optional Doctor-specific fields
  specialization: { type: String },
  contact: { type: String },
  workingHours: { type: String },
  image: { type: String },
  department: { type: String },
  shift: { type: String, enum: ['Day', 'Night', 'Full-time'], default: 'Day' }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

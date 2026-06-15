const express = require('express');
const User = require('../models/User');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// GET all doctors
router.get('/', protect, async (req, res) => {
  try {
    const doctors = await User.find({ role: 'Doctor' }).select('-password');
    res.json(doctors);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// POST a new doctor
router.post('/', protect, admin, async (req, res) => {
  try {
    const { name, email, password, specialization, contact, workingHours, image } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });
    
    user = await User.create({ 
      name, email, password, role: 'Doctor', specialization, contact, workingHours, image 
    });
    
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, specialization: user.specialization, contact: user.contact
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// DELETE a doctor
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Doctor removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// PUT update doctor
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const doc = await User.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Doctor not found' });
    Object.assign(doc, req.body);
    // don't overwrite password blindly if not provided
    if(req.body.password === "") delete doc.password; 
    await doc.save();
    res.json(doc);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

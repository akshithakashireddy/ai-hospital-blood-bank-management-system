const express = require('express');
const Emergency = require('../models/Emergency');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const emergencies = await Emergency.find().populate('assignedDoctor ambulance').sort('-createdAt');
    res.json(emergencies);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const emergency = new Emergency(req.body);
    await emergency.save();
    res.status(201).json(emergency);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const emergency = await Emergency.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(emergency);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

module.exports = router;

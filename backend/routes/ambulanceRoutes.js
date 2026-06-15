const express = require('express');
const Ambulance = require('../models/Ambulance');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/ambulance
router.get('/', protect, async (req, res) => {
  try {
    const fleet = await Ambulance.find({}).sort('-createdAt');
    res.json(fleet);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   POST /api/ambulance
router.post('/', protect, async (req, res) => {
  try {
    const { plateNumber, driverName, contactNumber, location } = req.body;
    const ambulance = await Ambulance.create({ plateNumber, driverName, contactNumber, location });
    res.status(201).json(ambulance);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   PUT /api/ambulance/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const { status, location, driverName } = req.body;
    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) return res.status(404).json({ message: 'Not found' });
    
    if (status) ambulance.status = status;
    if (location) ambulance.location = location;
    if (driverName) ambulance.driverName = driverName;
    
    await ambulance.save();
    res.json(ambulance);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   DELETE /api/ambulance/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) return res.status(404).json({ message: 'Not found' });
    await ambulance.deleteOne();
    res.json({ message: 'Ambulance removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

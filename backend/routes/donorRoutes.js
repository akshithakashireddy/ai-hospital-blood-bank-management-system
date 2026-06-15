const express = require('express');
const Donor = require('../models/Donor');
const { protect, doctorOrAdmin, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, doctorOrAdmin, async (req, res) => {
  try {
    const donors = await Donor.find({}).sort('-createdAt');
    res.json(donors);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/', protect, doctorOrAdmin, async (req, res) => {
  try {
    const donor = await Donor.create(req.body);
    res.status(201).json(donor);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.put('/:id', protect, admin, async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(donor);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.delete('/:id', protect, admin, async (req, res) => {
  try {
    await Donor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Donor removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

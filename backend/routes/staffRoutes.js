const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/staff
router.get('/', protect, async (req, res) => {
  try {
    const staffList = await User.find({ role: { $in: ['Nurse', 'Staff'] } }).select('-password').sort('-createdAt');
    res.json(staffList);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   POST /api/staff (Onboard Staff)
router.post('/', protect, async (req, res) => {
  try {
    const { name, email, password, role, department, shift, contact } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    
    const user = await User.create({ name, email, password, role, department, shift, contact });
    res.status(201).json({ id: user._id, name: user.name, role: user.role, department: user.department });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   DELETE /api/staff/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!['Nurse', 'Staff'].includes(user.role)) return res.status(403).json({ message: 'Only staff can be removed from this interface' });
    
    await user.deleteOne();
    res.json({ message: 'Staff member removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

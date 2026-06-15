const express = require('express');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [{ recipient: req.user._id }, { recipient: null }]
    }).sort('-createdAt');
    res.json(notifications);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const notification = new Notification(req.body);
    await notification.save();
    res.status(201).json(notification);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

router.put('/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
    res.json(notification);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

router.put('/mark-all-read', protect, async (req, res) => {
  try {
    await Notification.updateMany({ $or: [{ recipient: req.user._id }, { recipient: null }] }, { read: true });
    res.json({ message: 'All marked read' });
  } catch (error) { res.status(400).json({ message: error.message }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted' });
  } catch (error) { res.status(400).json({ message: error.message }); }
});

module.exports = router;

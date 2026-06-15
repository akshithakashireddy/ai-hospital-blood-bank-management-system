const express = require('express');
const BloodInventory = require('../models/BloodInventory');
const BloodRequest = require('../models/BloodRequest');
const { protect, doctorOrAdmin, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// User requested GET /api/blood and POST /api/blood
router.get('/', protect, async (req, res) => {
  try {
    let inventory = await BloodInventory.find({});
    if (inventory.length === 0) {
      const groups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
      const initialData = groups.map(g => ({ bloodGroup: g, unitsAvailable: Math.floor(Math.random() * 20), threshold: 5 }));
      inventory = await BloodInventory.insertMany(initialData);
    }
    res.json(inventory);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/', protect, admin, async (req, res) => {
  // To satisfy "POST /api/blood" which might mean adding stock completely 
  try {
    const { bloodGroup, unitsAvailable, threshold } = req.body;
    let inv = await BloodInventory.findOne({ bloodGroup });
    if(inv) {
      inv.unitsAvailable = unitsAvailable !== undefined ? unitsAvailable : inv.unitsAvailable;
      inv.threshold = threshold !== undefined ? threshold : inv.threshold;
      await inv.save();
    } else {
      inv = await BloodInventory.create({ bloodGroup, unitsAvailable, threshold });
    }
    
    if (inv.unitsAvailable < inv.threshold) {
      const io = req.app.get('io');
      io.emit('new_alert', { type: 'Low Blood Stock', message: `${inv.bloodGroup} critically low (${inv.unitsAvailable} units)` });
    }
    res.json(inv);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// Update specific stock (PUT) 
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const { unitsAvailable, threshold } = req.body;
    const inv = await BloodInventory.findById(req.params.id);
    if (!inv) return res.status(404).json({ message: 'Inventory not found' });
    
    inv.unitsAvailable = unitsAvailable !== undefined ? unitsAvailable : inv.unitsAvailable;
    inv.threshold = threshold !== undefined ? threshold : inv.threshold;
    await inv.save();
    
    if (inv.unitsAvailable < inv.threshold) {
      const io = req.app.get('io');
      io.emit('new_alert', { type: 'Low Blood Stock', message: `${inv.bloodGroup} critically low (${inv.unitsAvailable} units)` });
    }
    res.json(inv);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// Requests logic embedded under blood group
router.post('/request', protect, doctorOrAdmin, async (req, res) => {
  try {
    const { patient, bloodGroup, unitsRequired, urgency } = req.body;
    const request = await BloodRequest.create({ patient, requestedBy: req.user._id, bloodGroup, unitsRequired, urgency });
    
    if (urgency === 'Emergency') {
      const io = req.app.get('io');
      io.emit('new_alert', { type: 'Emergency Request', message: `Emergency Request for ${bloodGroup} (${unitsRequired} units)` });
    }
    res.status(201).json(request);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/request', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'Patient' ? { patient: req.user._id } : {};
    const requests = await BloodRequest.find(filter).populate('patient', 'name condition').populate('requestedBy', 'name').sort('-createdAt');
    res.json(requests);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.put('/request/:id/status', protect, admin, async (req, res) => {
  try {
    const { status } = req.body;
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (status === 'Fulfilled' && request.status !== 'Fulfilled') {
      const inventory = await BloodInventory.findOne({ bloodGroup: request.bloodGroup });
      if (!inventory || inventory.unitsAvailable < request.unitsRequired) {
        return res.status(400).json({ message: 'Not enough blood units available' });
      }
      inventory.unitsAvailable -= request.unitsRequired;
      await inventory.save();
    }
    request.status = status;
    await request.save();
    res.json(request);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

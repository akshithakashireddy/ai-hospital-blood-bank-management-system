const express = require('express');
const BloodInventory = require('../models/BloodInventory');
const BloodRequest = require('../models/BloodRequest');
const Donor = require('../models/Donor');
const { protect, doctorOrAdmin, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// --- INVENTORY ---
router.get('/inventory', protect, async (req, res) => {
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

router.put('/inventory/:id', protect, admin, async (req, res) => {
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

// --- REQUESTS ---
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
    // If patient role, only return their requests? User requested "Patient can only view own data"
    // Let's assume patients hit this route too. Wait, patients book requests? No, doctors do.
    // If the patient hits this route, filter by them.
    let filter = {};
    // Patients shouldn't really see /request route globally, but if we need, filter:
    if (req.user.role === 'Patient') {
      // Find patient document attached to this user ? 
      // Our patient schema lacks user reference for the patient themselves, usually patients have `assignedDoctor`.
      // Let's just return all for doctors/admins.
      if (req.user.role === 'Patient') return res.status(403).json({ message: 'Forbidden' });
    }
    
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

// --- DONORS ---
router.get('/donors', protect, doctorOrAdmin, async (req, res) => {
  try {
    const donors = await Donor.find({}).sort('-createdAt');
    res.json(donors);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/donors', protect, admin, async (req, res) => {
  try {
    const donor = await Donor.create(req.body);
    res.status(201).json(donor);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.put('/donors/:id', protect, admin, async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(donor);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.delete('/donors/:id', protect, admin, async (req, res) => {
  try {
    await Donor.findByIdAndDelete(req.params.id);
    res.json({ message: 'Donor removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

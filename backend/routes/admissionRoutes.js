const express = require('express');
const Admission = require('../models/Admission');
const Bed = require('../models/Bed');
const Patient = require('../models/Patient');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const admissions = await Admission.find().populate('patient doctor bed').sort('-createdAt');
    res.json(admissions);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const { patient, doctor, ward, type, bedId } = req.body;
    
    let bed;
    if (bedId) {
      bed = await Bed.findById(bedId);
      if (bed && bed.status === 'Available') {
        bed.status = 'Occupied';
        bed.assignedPatient = patient;
        await bed.save();
      } else {
        return res.status(400).json({ message: "Bed is not available" });
      }
    }

    const admission = new Admission({ patient, doctor, ward, type, bed: bedId });
    await admission.save();

    await Patient.findByIdAndUpdate(patient, { status: 'Admitted', ward });

    res.status(201).json(admission);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

router.put('/:id/discharge', protect, async (req, res) => {
  try {
    const admission = await Admission.findById(req.params.id);
    if (!admission) return res.status(404).json({ message: 'Admission not found' });

    admission.status = 'Discharged';
    admission.dischargeDate = Date.now();
    await admission.save();

    if (admission.bed) {
      await Bed.findByIdAndUpdate(admission.bed, { status: 'Available', assignedPatient: null });
    }
    
    await Patient.findByIdAndUpdate(admission.patient, { status: 'Recovering', ward: 'General' });

    res.json(admission);
  } catch (error) { res.status(400).json({ message: error.message }); }
});

module.exports = router;

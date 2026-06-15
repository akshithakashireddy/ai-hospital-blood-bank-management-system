const express = require('express');
const Patient = require('../models/Patient');
const Prescription = require('../models/Prescription');
const MedicalRecord = require('../models/MedicalRecord');
const { protect, doctorOrAdmin } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const router = express.Router();

// Multer Config
const storage = multer.diskStorage({
  destination(req, file, cb) { cb(null, 'uploads/'); },
  filename(req, file, cb) { cb(null, `${Date.now()}-${file.originalname}`); }
});
const upload = multer({ 
  storage, 
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDFs and Image files are allowed'));
    }
  } 
});

const calculateRisk = (patient) => {
  let score = 0;
  if (patient.age >= 60) score += 15;
  if (patient.age < 10) score += 5;
  const conditionNormal = patient.condition.toLowerCase();
  if (conditionNormal.includes('critical') || conditionNormal.includes('icu')) score += 30;
  patient.riskScore = Math.min(score, 100);
  if (patient.riskScore >= 60) patient.riskLevel = 'High';
  else if (patient.riskScore >= 30) patient.riskLevel = 'Medium';
  else patient.riskLevel = 'Low';
};

router.get('/', protect, async (req, res) => {
  try {
    const patients = await Patient.find({}).populate('assignedDoctor', 'name email');
    res.json(patients);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/', protect, doctorOrAdmin, async (req, res) => {
  try {
    const patientBody = req.body;
    calculateRisk(patientBody);
    const patient = await Patient.create(patientBody);
    
    // Alert system logic: if high risk, emit socket event
    if (patient.riskLevel === 'High') {
      const io = req.app.get('io');
      io.emit('new_alert', { type: 'Critical Patient', message: `${patient.name} admitted as High Risk` });
    }

    res.status(201).json(patient);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('assignedDoctor', 'name');
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.put('/:id', protect, doctorOrAdmin, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    Object.assign(patient, req.body);
    calculateRisk(patient);
    const updatedPatient = await patient.save();
    res.json(updatedPatient);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.delete('/:id', protect, doctorOrAdmin, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    await patient.deleteOne();
    await Prescription.deleteMany({ patient: req.params.id });
    await MedicalRecord.deleteMany({ patient: req.params.id });
    res.json({ message: 'Patient and records removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// --- PRESCRIPTIONS ---
router.get('/:id/prescriptions', protect, async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.params.id }).populate('doctor', 'name').sort('-createdAt');
    res.json(prescriptions);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/:id/prescriptions', protect, doctorOrAdmin, async (req, res) => {
  try {
    const prescription = await Prescription.create({
      patient: req.params.id,
      doctor: req.user._id,
      medicines: req.body.medicines,
      notes: req.body.notes
    });
    res.status(201).json(prescription);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.delete('/prescriptions/:id', protect, doctorOrAdmin, async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) return res.status(404).json({ message: 'Not found' });
    await prescription.deleteOne();
    res.json({ message: 'Prescription removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// --- MEDICAL RECORDS ---
router.get('/:id/records', protect, async (req, res) => {
  try {
    const records = await MedicalRecord.find({ patient: req.params.id }).populate('uploadedBy', 'name').sort('-createdAt');
    res.json(records);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/:id/records', protect, doctorOrAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a file' });
    const record = await MedicalRecord.create({
      patient: req.params.id,
      uploadedBy: req.user._id,
      title: req.body.title || 'Medical Report',
      fileUrl: `/uploads/${req.file.filename}`
    });
    res.status(201).json(record);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

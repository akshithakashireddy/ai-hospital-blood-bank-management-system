const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const MedicalRecord = require('../models/MedicalRecord');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Ensure upload directory exists
const uploadDir = 'uploads/records';
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination(req, file, cb) { cb(null, uploadDir); },
  filename(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

// @route   GET /api/records
router.get('/', protect, async (req, res) => {
  try {
    const records = await MedicalRecord.find({})
      .populate('patient', 'name')
      .populate('uploadedBy', 'name role')
      .sort('-createdAt');
    res.json(records);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   POST /api/records
router.post('/', protect, upload.single('report'), async (req, res) => {
  try {
    const { patient, title } = req.body;
    if (!req.file) return res.status(400).json({ message: 'Please upload a file' });
    
    const record = await MedicalRecord.create({
      patient,
      title,
      uploadedBy: req.user._id,
      fileUrl: `/uploads/records/${req.file.filename}`,
      date: new Date()
    });
    
    const populated = await record.populate('patient', 'name');
    res.status(201).json(populated);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   DELETE /api/records/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Not found' });
    
    // Optional: Delete physical file
    const filePath = path.join(__dirname, '..', record.fileUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    
    await record.deleteOne();
    res.json({ message: 'Record deleted' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

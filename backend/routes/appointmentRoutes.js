const express = require('express');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   GET /api/appointments
router.get('/', protect, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'Patient') filter.patient = req.user._id;
    if (req.user.role === 'Doctor') filter.doctor = req.user._id;

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name condition')
      .populate('doctor', 'name specialization')
      .sort('date');
    res.json(appointments);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @route   POST /api/appointments
router.post('/', protect, async (req, res) => {
  try {
    const { patient, doctor, date, time, notes } = req.body;
    const patientId = req.user.role === 'Patient' ? req.user._id : patient;
    const doctorId = req.user.role === 'Doctor' ? req.user._id : doctor;
    
    const appointment = await Appointment.create({
      patient: patientId, doctor: doctorId, date, time, notes, status: 'Scheduled'
    });
    res.status(201).json(appointment);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// SEED ROUTE: For testing current doctor appointments
router.post('/seed-me', protect, async (req, res) => {
  if (req.user.role !== 'Doctor') return res.status(403).json({ message: 'Only Doctors can seed themselves' });
  try {
    const patients = await Patient.find({}).limit(5);
    if (patients.length === 0) return res.status(400).json({ message: 'No patients found to seed appointments' });
    
    const times = ['09:00', '10:30', '11:45', '14:00', '15:30'];
    const seeded = [];
    for (let i = 0; i < patients.length; i++) {
        const appt = await Appointment.create({
            patient: patients[i]._id,
            doctor: req.user._id,
            date: new Date(),
            time: times[i % times.length],
            status: 'Scheduled',
            notes: 'Follow-up consultation'
        });
        seeded.push(appt);
    }
    res.json({ message: 'Seeded 5 appointments for your account!', count: seeded.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// @route   PUT /api/appointments/:id/status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Not found' });
    appointment.status = status;
    await appointment.save();
    res.json(appointment);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

const express = require('express');
const Patient = require('../models/Patient');
const BloodInventory = require('../models/BloodInventory');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const User = require('../models/User');
const Ambulance = require('../models/Ambulance');
const Bed = require('../models/Bed');
const Emergency = require('../models/Emergency');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/stats', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // 1. Total Patients
    const totalPatients = await Patient.countDocuments();
    
    // 2. ICU Patients
    const icuPatients = await Patient.countDocuments({ ward: 'ICU', status: { $ne: 'Recovering' } });
    
    const allPatients = await Patient.find();
    const highRisk = allPatients.filter(p => p.riskLevel === 'High' || p.condition?.toLowerCase().includes('cardiac') || p.condition?.toLowerCase().includes('hyper')).length;

    // 3. Today's Appointments
    let apptFilter = { date: { $gte: today, $lte: endOfDay } };
    if (req.user.role === 'Doctor') apptFilter.doctor = req.user._id;
    const todaysAppointments = await Appointment.countDocuments(apptFilter);
    const totalAppointments = await Appointment.countDocuments();

    // 4. Emergency Cases
    const emergencyCases = await Emergency.countDocuments({ status: 'Active' });

    // 5. Available Beds
    const totalBeds = await Bed.countDocuments();
    const availableBeds = await Bed.countDocuments({ status: 'Available' });

    // 6. Blood Units Available
    const totalBloodInv = await BloodInventory.aggregate([{ $group: { _id: null, totalUnits: { $sum: '$unitsAvailable' } } }]);
    const totalBloodUnits = totalBloodInv.length > 0 ? totalBloodInv[0].totalUnits : 0;

    // 7. Active Ambulances
    const activeAmbulance = await Ambulance.countDocuments({ status: 'Active' });
    const totalAmbulance = await Ambulance.countDocuments();

    // 8. Staff On Duty
    const onDutyStaff = await User.countDocuments({ shift: 'Day' }); // Using 'Day' as proxy for currently on duty
    const totalStaff = await User.countDocuments({ role: { $in: ['Nurse', 'Doctor', 'Staff'] } });

    // Other aggregations for charts
    const scheduledAppts = await Appointment.countDocuments({ status: 'Scheduled' });
    const completedAppts = await Appointment.countDocuments({ status: 'Completed' });
    const cancelledAppts = await Appointment.countDocuments({ status: 'Cancelled' });

    const wardDistribution = await Patient.aggregate([{ $group: { _id: '$ward', count: { $sum: 1 } } }]);
    const bloodStockData = await BloodInventory.find({}).select('bloodGroup unitsAvailable -_id');

    // MOCK DATA for Charts (Visuals)
    const performanceData = [{ name: 'Mon', value: 18 }, { name: 'Tue', value: 24 }, { name: 'Wed', value: 15 }, { name: 'Thu', value: 28 }, { name: 'Fri', value: 22 }, { name: 'Sat', value: 10 }, { name: 'Sun', value: 8 }];
    
    res.json({
      cards: { 
        totalPatients, 
        icuPatients,
        highRisk,
        todaysAppointments, 
        emergencyCases,
        availableBeds,
        totalBloodUnits,
        activeAmbulance,
        onDutyStaff
      },
      charts: {
        wardDistribution: wardDistribution.map(w => ({ name: w._id, value: w.count })),
        bloodStock: bloodStockData.map(b => ({ name: b.bloodGroup, value: b.unitsAvailable })),
        appointmentSummary: [
          { name: 'Scheduled', value: scheduledAppts || 0 },
          { name: 'Completed', value: completedAppts || 0 },
          { name: 'Cancelled', value: cancelledAppts || 0 }
        ],
        performance: performanceData
      }
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/alerts', protect, async (req, res) => {
  try {
    const alerts = [];
    const lowBlood = await BloodInventory.find({ $expr: { $lt: ["$unitsAvailable", "$threshold"] } });
    lowBlood.forEach(b => { alerts.push({ id: `blood-${b._id}`, type: 'Low Blood', message: `${b.bloodGroup} critically low`, severe: true }); });
    res.json(alerts);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;

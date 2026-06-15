const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Patient = require('./models/Patient');
const BloodInventory = require('./models/BloodInventory');
const Donor = require('./models/Donor');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const seedData = async () => {
  try {
    const force = process.argv.includes('--force');
    const userCount = await User.countDocuments();

    if (userCount > 0 && !force) {
      console.log('Database already contains data. Skipping seeding. Use --force to clear and re-seed.');
      process.exit();
    }

    console.log(force ? 'Forcing re-seed...' : 'Database empty. Starting seeding...');
    console.log('Clearing old data...');
    await User.deleteMany();
    await Patient.deleteMany();
    await BloodInventory.deleteMany();
    await Donor.deleteMany();

    console.log('Creating Admin & Doctors...');
    const salt = await bcrypt.genSalt(10);
    const pass = await bcrypt.hash('admin123', salt);

    const admin = await User.create({ name: 'System Admin', email: 'admin@clinic.com', password: pass, role: 'Admin' });
    
    const docs = await User.insertMany([
      { name: 'Dr. Gregory House', email: 'house@clinic.com', password: pass, role: 'Doctor', specialization: 'Diagnostic Medicine', workingHours: '09:00 AM - 05:00 PM', image: 'https://i.pravatar.cc/150?u=1' },
      { name: 'Dr. Stephen Strange', email: 'strange@clinic.com', password: pass, role: 'Doctor', specialization: 'Neurosurgery', workingHours: '10:00 AM - 08:00 PM', image: 'https://i.pravatar.cc/150?u=2' },
      { name: 'Dr. Meredith Grey', email: 'grey@clinic.com', password: pass, role: 'Doctor', specialization: 'General Surgery', workingHours: '07:00 AM - 07:00 PM', image: 'https://i.pravatar.cc/150?u=3' },
    ]);

    console.log('Creating Patients...');
    const patients = await Patient.insertMany([
      { name: 'John Doe', age: 45, gender: 'Male', condition: 'Cardiac Arrest', ward: 'ICU', status: 'Critical', assignedDoctor: docs[0]._id, riskScore: 85, riskLevel: 'High', vitals: { heartRate: 140, oxygenLevel: 88, bloodPressure: '160/100', temperature: 101.2 } },
      { name: 'Jane Smith', age: 32, gender: 'Female', condition: 'Post-Op Recovery', ward: 'ICU', status: 'Recovering', assignedDoctor: docs[2]._id, riskScore: 40, riskLevel: 'Medium', vitals: { heartRate: 85, oxygenLevel: 96, bloodPressure: '120/80', temperature: 99.1 } },
      { name: 'Robert Baratheon', age: 55, gender: 'Male', condition: 'Hunting Injury', ward: 'General', status: 'Stable', assignedDoctor: docs[1]._id, riskScore: 20, riskLevel: 'Low' },
      { name: 'Arya Stark', age: 18, gender: 'Female', condition: 'Minor Lacerations', ward: 'OPD', status: 'Stable', assignedDoctor: docs[2]._id, riskScore: 10, riskLevel: 'Low' },
      { name: 'Walter White', age: 50, gender: 'Male', condition: 'Lung Cancer, Advanced', ward: 'ICU', status: 'Critical', assignedDoctor: docs[0]._id, riskScore: 95, riskLevel: 'High', vitals: { heartRate: 60, oxygenLevel: 90, bloodPressure: '100/60', temperature: 98.4 } },
      { name: 'Peter Parker', age: 21, gender: 'Male', condition: 'Spider Bite Reaction', ward: 'General', status: 'Recovering', assignedDoctor: docs[1]._id, riskScore: 35, riskLevel: 'Medium' }
    ]);

    console.log('Seeding Blood Inventory...');
    await BloodInventory.insertMany([
      { bloodGroup: 'A+', unitsAvailable: 15, threshold: 5 },
      { bloodGroup: 'A-', unitsAvailable: 3, threshold: 5 }, // Low
      { bloodGroup: 'B+', unitsAvailable: 25, threshold: 10 },
      { bloodGroup: 'B-', unitsAvailable: 8, threshold: 5 },
      { bloodGroup: 'O+', unitsAvailable: 40, threshold: 15 },
      { bloodGroup: 'O-', unitsAvailable: 1, threshold: 4 }, // Critical
      { bloodGroup: 'AB+', unitsAvailable: 10, threshold: 5 },
      { bloodGroup: 'AB-', unitsAvailable: 5, threshold: 5 }
    ]);

    console.log('Seeding Donors...');
    await Donor.insertMany([
      { name: 'Clark Kent', age: 30, bloodGroup: 'O-', contact: 'clark@dailyplanet.com', isEligible: true },
      { name: 'Bruce Wayne', age: 40, bloodGroup: 'AB+', contact: 'bruce@wayne.com', isEligible: true },
      { name: 'Diana Prince', age: 35, bloodGroup: 'A-', contact: 'diana@amazon.com', isEligible: false }
    ]);

    console.log('Database Seeding Complete! Exit process.');
    process.exit();

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedData();

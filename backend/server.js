require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');

// Connect DB
connectDB();

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

// Ensure uploads dir
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
const recordsDir = path.join(uploadsDir, 'records');
if (!fs.existsSync(recordsDir)) fs.mkdirSync(recordsDir);

// Serve Static Files for Uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*", methods: ["GET", "POST"] } });
app.set('io', io);

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/blood', require('./routes/bloodRoutes'));
app.use('/api/donors', require('./routes/donorRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/ambulance', require('./routes/ambulanceRoutes'));
app.use('/api/records', require('./routes/recordRoutes'));
// New Modules
app.use('/api/admissions', require('./routes/admissionRoutes'));
app.use('/api/beds', require('./routes/bedRoutes'));
app.use('/api/emergency', require('./routes/emergencyRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

app.get('/', (req, res) => res.send('API running...'));

io.on('connection', (socket) => {
  socket.on('disconnect', () => {});
});

// ICU Vitals Simulator
const Patient = require('./models/Patient');
setInterval(async () => {
  try {
    const icuPatients = await Patient.find({ ward: 'ICU', status: { $ne: 'Recovering' } });
    if (!icuPatients.length) return;
    const vitalsData = icuPatients.map(p => {
      let hr = p.vitals?.heartRate || 80;
      let o2 = p.vitals?.oxygenLevel || 98;
      let temp = p.vitals?.temperature || 98.6;
      hr = Math.max(40, Math.min(180, hr + (Math.floor(Math.random() * 5) - 2)));
      o2 = Math.max(70, Math.min(100, o2 + (Math.floor(Math.random() * 3) - 1)));
      temp = parseFloat((Math.max(95, Math.min(105, temp + (Math.random() * 0.4 - 0.2)))).toFixed(1));
      const sbp = Math.floor(Math.random() * 10) + 115;
      const dbp = Math.floor(Math.random() * 10) + 75;
      return { _id: p._id, name: p.name, vitals: { heartRate: hr, oxygenLevel: o2, temperature: temp, bloodPressure: `${sbp}/${dbp}` } };
    });
    for (const update of vitalsData) { await Patient.updateOne({ _id: update._id }, { $set: { vitals: update.vitals } }); }
    io.emit('vitals_update', vitalsData);
  } catch (error) { console.error('Error in vitals simulator:', error); }
}, 3000);

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

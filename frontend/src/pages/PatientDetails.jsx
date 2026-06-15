import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import { FileText, Pill, Calendar, UploadCloud, ChevronLeft, Trash2, User, Activity, Heart, Wind, Thermometer } from 'lucide-react';

const LiveVitals = ({ patientId }) => {
  const [vitals, setVitals] = useState(null);
  useEffect(() => {
    const socket = io('http://localhost:5001');
    socket.on('vitals_update', (data) => {
      const match = data.find(p => p._id === patientId);
      if (match) setVitals(match.vitals);
    });
    return () => socket.close();
  }, [patientId]);

  if (!vitals) return <div className="p-4 text-center text-slate-500 font-semibold italic animate-pulse">Establishing Telemetry Link...</div>;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
      <div className="bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-900/50 p-4 rounded-xl relative overflow-hidden group">
         <Heart className="w-12 h-12 text-rose-500 absolute -bottom-2 -right-2 opacity-10 group-hover:scale-110 transition-transform" />
         <p className="text-xs font-black uppercase tracking-widest text-rose-600 dark:text-rose-400 opacity-70 mb-1">Heart Rate</p>
         <p className="text-2xl font-black text-rose-900 dark:text-rose-100">{vitals.heartRate} <span className="text-[10px] uppercase">bpm</span></p>
      </div>
      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-900/50 p-4 rounded-xl relative overflow-hidden group">
         <Wind className="w-12 h-12 text-blue-500 absolute -bottom-2 -right-2 opacity-10 group-hover:scale-110 transition-transform" />
         <p className="text-xs font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 opacity-70 mb-1">SpO2</p>
         <p className="text-2xl font-black text-blue-900 dark:text-blue-100">{vitals.oxygenLevel} <span className="text-[10px] uppercase">%</span></p>
      </div>
      <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/50 p-4 rounded-xl relative overflow-hidden group">
         <Thermometer className="w-12 h-12 text-amber-500 absolute -bottom-2 -right-2 opacity-10 group-hover:scale-110 transition-transform" />
         <p className="text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 opacity-70 mb-1">Temp</p>
         <p className="text-2xl font-black text-amber-900 dark:text-amber-100">{vitals.temperature}°F</p>
      </div>
      <div className="bg-teal-50 dark:bg-teal-900/10 border border-teal-200 dark:border-teal-900/50 p-4 rounded-xl relative overflow-hidden group">
         <Activity className="w-12 h-12 text-teal-500 absolute -bottom-2 -right-2 opacity-10 group-hover:scale-110 transition-transform" />
         <p className="text-xs font-black uppercase tracking-widest text-teal-600 dark:text-teal-400 opacity-70 mb-1">Blood Pres</p>
         <p className="text-xl font-black text-teal-900 dark:text-teal-100 mt-1">{vitals.bloodPressure}</p>
      </div>
    </div>
  );
};

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [patient, setPatient] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const [rxForm, setRxForm] = useState({ name: '', dosage: '', duration: '', notes: '' });
  const [recordForm, setRecordForm] = useState({ title: '', file: null });

  const fetchData = async () => {
    try {
      const [pRes, rxRes, recRes] = await Promise.all([
        api.get(`/patients/${id}`),
        api.get(`/patients/${id}/prescriptions`),
        api.get(`/patients/${id}/records`)
      ]);
      setPatient(pRes.data);
      setPrescriptions(rxRes.data);
      setRecords(recRes.data);
    } catch (err) {
      toast.error('Failed to load patient data');
      navigate('/patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const addPrescription = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/patients/${id}/prescriptions`, {
        medicines: [{ name: rxForm.name, dosage: rxForm.dosage, duration: rxForm.duration }],
        notes: rxForm.notes
      });
      toast.success('Prescription added');
      setRxForm({ name: '', dosage: '', duration: '', notes: '' });
      fetchData();
    } catch (err) { toast.error('Failed to add prescription'); }
  };

  const uploadRecord = async (e) => {
    e.preventDefault();
    if (!recordForm.file) return toast.error('Select a file to upload');
    const formData = new FormData();
    formData.append('title', recordForm.title);
    formData.append('file', recordForm.file);

    try {
      toast.loading('Uploading...', { id: 'upload' });
      await api.post(`/patients/${id}/records`, formData, { headers: { 'Content-Type': 'multipart/form-data' }});
      toast.success('Record uploaded', { id: 'upload' });
      setRecordForm({ title: '', file: null });
      fetchData();
    } catch (err) { toast.error('Upload failed', { id: 'upload' }); }
  };

  if (loading) return (
    <div className="p-8 space-y-4">
      <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
      <div className="h-48 w-full bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex items-center gap-4">
        <button onClick={() => navigate('/patients')} className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{patient.name}</h1>
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500 dark:text-slate-400 mt-1">ID: {patient._id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
          <div className="glass-card p-6">
            <div className="w-16 h-16 bg-gradient-to-br from-teal-400 to-teal-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-teal-500/20">
               <User className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">Clinical Profile</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center"><span className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Age</span> <span className="font-black dark:text-slate-200">{patient.age}</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Gender</span> <span className="font-black dark:text-slate-200">{patient.gender}</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Ward</span> <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full font-black text-xs text-slate-700 dark:text-slate-300">{patient.ward}</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Condition</span> <span className="font-black dark:text-slate-200">{patient.condition}</span></div>
              <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-4">
                 <span className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider flex items-center gap-1">AI Triage Risk</span> 
                 <span className={`px-3 py-1 rounded-full font-black text-xs uppercase border ${patient.riskLevel === 'High' ? 'text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-900/50' : patient.riskLevel === 'Medium' ? 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-900/50' : 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-900/50'}`}>
                  {patient.riskLevel}
                </span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-xl font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2"><FileText className="w-5 h-5 text-teal-600 dark:text-teal-400"/> Medical Records (EHR)</h3>
            {(user.role === 'Admin' || user.role === 'Doctor') && (
              <form onSubmit={uploadRecord} className="mb-6 space-y-3 border-2 border-dashed border-slate-200 dark:border-slate-800 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/20">
                <input required type="text" placeholder="Record Title (e.g. MRI Scan)" className="input-base text-sm py-2" value={recordForm.title} onChange={e => setRecordForm({...recordForm, title: e.target.value})} />
                <input required type="file" className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:uppercase file:tracking-wider file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 dark:file:bg-teal-500/10 dark:file:text-teal-400 dark:hover:file:bg-teal-500/20 transition-all" onChange={e => setRecordForm({...recordForm, file: e.target.files[0]})} />
                <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white py-2.5 rounded-xl font-bold flex justify-center items-center gap-2 transition-colors shadow">
                  <UploadCloud className="w-4 h-4"/> Upload to Vault
                </button>
              </form>
            )}

            <div className="space-y-3">
              {records.length === 0 ? <p className="text-sm text-slate-500 font-semibold italic text-center p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl">No scans or charts available.</p> : records.map(rec => (
                <div key={rec._id} className="flex flex-col p-4 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-teal-400 dark:hover:border-teal-600 bg-white dark:bg-slate-900 shadow-sm transition-colors group">
                  <a href={`http://127.0.0.1:5001${rec.fileUrl}`} target="_blank" rel="noreferrer" className="text-slate-800 dark:text-white font-bold group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4" /> {rec.title}
                  </a>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold flex justify-between">
                     <span>{new Date(rec.date).toLocaleDateString()}</span>
                     <span>Doc {rec.uploadedBy?.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-1 lg:col-span-2 space-y-6">
          {/* Real-time ICU WebSockets logic mount */}
          {patient.ward === 'ICU' && (
             <div className="glass-card p-6 border-t-4 border-t-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.05)] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-5"><Activity className="w-32 h-32"/></div>
                <h3 className="text-xl font-black text-rose-600 dark:text-rose-400 flex items-center gap-2 tracking-tight">
                  <Activity className="w-5 h-5 animate-pulse"/> Active ICU Telemetry
                </h3>
                <p className="text-xs font-bold text-slate-500 mt-1 uppercase tracking-widest">Hard-linked via Secure WebSockets</p>
                <LiveVitals patientId={patient._id} />
             </div>
          )}

          <div className="glass-card p-6 min-h-[400px]">
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-6 tracking-tight flex items-center gap-2"><Pill className="w-6 h-6 text-teal-600 dark:text-teal-400"/> Prescriptions Pharmacy</h3>
            
            {(user.role === 'Admin' || user.role === 'Doctor') && (
              <form onSubmit={addPrescription} className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/30 p-5 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
                <input required placeholder="Drug Name" className="input-base text-sm py-2" value={rxForm.name} onChange={e => setRxForm({...rxForm, name: e.target.value})} />
                <input required placeholder="Dosage (500mg)" className="input-base text-sm py-2" value={rxForm.dosage} onChange={e => setRxForm({...rxForm, dosage: e.target.value})} />
                <input required placeholder="Duration (7 days)" className="input-base text-sm py-2" value={rxForm.duration} onChange={e => setRxForm({...rxForm, duration: e.target.value})} />
                <button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-colors text-sm py-2 shadow-md">Add Prescription</button>
                <input placeholder="Administrator Notes / Route" className="input-base text-sm py-2 lg:col-span-4" value={rxForm.notes} onChange={e => setRxForm({...rxForm, notes: e.target.value})} />
              </form>
            )}

            <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 space-y-8 pl-6">
              {prescriptions.length === 0 ? (
                <div className="text-slate-500 font-medium italic mt-4 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl inline-block">No prescriptions have been issued to this patient yet.</div>
              ) : prescriptions.map(rx => (
                <div key={rx._id} className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:border-teal-400 dark:hover:border-teal-600 transition-colors">
                  <div className="absolute -left-[35px] top-6 w-4 h-4 bg-teal-500 border-4 border-slate-50 dark:border-[#1e293b] rounded-full shadow-sm" />
                  <div className="mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 font-black uppercase tracking-widest mb-1"><Calendar className="w-3 h-3"/> Issue Date: {new Date(rx.date).toLocaleString()}</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">Authorized by Dr. {rx.doctor?.name}</p>
                  </div>
                  
                  {rx.medicines.map((med, i) => (
                    <div key={i} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between gap-3 items-start md:items-center">
                       <div>
                         <span className="font-black text-lg text-slate-800 dark:text-white">{med.name}</span>
                       </div>
                       <div className="flex gap-2 text-xs font-black uppercase tracking-wider">
                          <span className="bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400 border border-teal-200 dark:border-teal-900/50 px-3 py-1.5 rounded-lg">{med.dosage}</span>
                          <span className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50 px-3 py-1.5 rounded-lg">{med.duration}</span>
                       </div>
                    </div>
                  ))}
                  {rx.notes && <p className="mt-4 text-sm text-slate-600 dark:text-slate-400 italic">"{rx.notes}"</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;

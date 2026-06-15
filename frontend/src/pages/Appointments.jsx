import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar as CalendarIcon, Clock, User, CheckCircle, XCircle } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patient: '', doctor: '', date: '', time: '09:00', notes: '' });

  const fetchData = async () => {
    try {
      const [apptRes, docsRes, patientsRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/doctors').catch(() => ({ data: [] })),
        api.get('/patients').catch(() => ({ data: [] }))
      ]);
      setAppointments(apptRes.data);
      if(user.role === 'Admin' || user.role === 'Doctor') {
        setDoctors(docsRes.data);
        setPatients(patientsRes.data);
      }
    } catch(err) { toast.error("Error loading data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [user]);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await api.post('/appointments', form);
      toast.success("Appointment Scheduled!");
      setShowModal(false);
      setForm({ patient: '', doctor: form.doctor, date: '', time: '09:00', notes: '' });
      fetchData();
    } catch(err) { 
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to schedule appointment"); 
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast.success(`Marked as ${status}`);
      fetchData();
    } catch(err) { toast.error("Failed to update"); }
  };

  // Safe formatting 
  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
              <CalendarIcon className="w-8 h-8 text-teal-600 dark:text-teal-400" />
              Appointments
           </h1>
           <p className="text-slate-500 dark:text-slate-400 font-medium">Manage patient consultations and clinical schedules.</p>
        </div>
        {(user.role === 'Admin' || user.role === 'Doctor') && (
           <button onClick={() => setShowModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2">
             <CalendarIcon className="w-5 h-5"/> Book Consultation
           </button>
        )}
      </div>

      <div className="bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm overflow-hidden">
        <h2 className="text-xl font-black text-slate-800 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">Schedule Timeline</h2>
        {loading ? (
           <div className="h-64 bg-slate-100 dark:bg-slate-800/50 rounded-xl animate-pulse w-full"></div>
        ) : (
          <div className="space-y-4">
            {appointments.length === 0 ? (
               <div className="text-center py-10 text-slate-500 font-semibold italic bg-slate-50 dark:bg-slate-800/20 rounded-xl">No upcoming appointments scheduled.</div>
            ) : appointments.map((appt) => (
              <div key={appt._id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-600 bg-slate-50 dark:bg-slate-800/40 transition-all group">
                 <div className="flex gap-4 items-center mb-4 md:mb-0">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-xl min-w-24 text-center shrink-0 shadow-sm">
                       <p className="text-xs font-black text-teal-600 dark:text-teal-400 uppercase tracking-widest">{formatDate(appt.date)}</p>
                       <p className="text-xl font-bold text-slate-800 dark:text-white mt-1">{appt.time}</p>
                    </div>
                    <div>
                       <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <User className="w-5 h-5 text-slate-400" /> {appt.patient?.name || 'Unknown Patient'}
                       </h3>
                       <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                          with <span className="text-teal-600 dark:text-teal-400">Dr. {appt.doctor?.name}</span> • {appt.doctor?.specialization}
                       </p>
                       {appt.notes && <p className="text-xs text-slate-500 italic mt-2 border-l-2 border-slate-300 dark:border-slate-600 pl-2 opacity-80 group-hover:opacity-100 transition-opacity">"{appt.notes}"</p>}
                    </div>
                 </div>
                 <div className="flex items-center gap-4 shrink-0 justify-end border-t border-slate-200 dark:border-slate-700 md:border-t-0 pt-4 md:pt-0 mt-2 md:mt-0">
                    <span className={`px-3 py-1 font-bold text-xs uppercase tracking-wider rounded-lg border ${
                        appt.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800' :
                        appt.status === 'Cancelled' ? 'bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' :
                        'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'
                    }`}>
                      {appt.status}
                    </span>
                    {(user.role === 'Admin' || user.role === 'Doctor') && appt.status === 'Scheduled' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleStatus(appt._id, 'Completed')} className="p-2 bg-slate-200 hover:bg-emerald-500 hover:text-white text-slate-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-emerald-600 rounded-lg transition-colors" title="Complete"><CheckCircle className="w-5 h-5"/></button>
                        <button onClick={() => handleStatus(appt._id, 'Cancelled')} className="p-2 bg-slate-200 hover:bg-red-500 hover:text-white text-slate-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-red-600 rounded-lg transition-colors" title="Cancel"><XCircle className="w-5 h-5"/></button>
                      </div>
                    )}
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Book Appointment</h2>
            <form onSubmit={handleBook} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 mb-1">Select Patient</label>
                <select required className="input-base font-bold" value={form.patient} onChange={e => setForm({...form, patient: e.target.value})}>
                  <option value="" disabled>Choose Patient...</option>
                  {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.condition})</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 mb-1">Assign Doctor</label>
                <select required className="input-base font-bold" value={form.doctor} onChange={e => setForm({...form, doctor: e.target.value})}>
                  <option value="" disabled>Select Doctor...</option>
                  {doctors.map(doc => <option key={doc._id} value={doc._id}>Dr. {doc.name} - {doc.specialization}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Date</label>
                    <input required type="date" className="input-base" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Time</label>
                    <input required type="time" className="input-base" value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
                 </div>
              </div>
              <textarea placeholder="Clinical notes/reason" rows="3" className="input-base resize-none" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}></textarea>
              <div className="flex gap-3 mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold transition-colors shadow-lg shadow-teal-600/20">Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;

import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { AlertTriangle, Plus, PhoneCall } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const Emergency = () => {
  const { refreshGlobalState } = useAppContext();
  const [emergencies, setEmergencies] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patientName: '', severity: 'High', description: '', assignedDoctor: '' });

  const fetchData = async () => {
    try {
      const [emRes, docRes] = await Promise.all([
        api.get('/emergency'),
        api.get('/doctors')
      ]);
      setEmergencies(emRes.data);
      setDoctors(docRes.data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.assignedDoctor) delete payload.assignedDoctor;
      await api.post('/emergency', payload);
      toast.success('Emergency dispatched');
      setForm({ patientName: '', severity: 'High', description: '', assignedDoctor: '' });
      setShowModal(false);
      fetchData();
      refreshGlobalState();
    } catch (err) { toast.error('Error escalating emergency'); }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/emergency/${id}`, { status });
      toast.success(`Emergency marked as ${status}`);
      fetchData();
      refreshGlobalState();
    } catch (err) { toast.error('Error updating status'); }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight flex items-center gap-3">
            <PhoneCall className="text-orange-500 w-8 h-8 animate-pulse" /> Emergency Response
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-semibold">Active dispatch and emergency incidents</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <button onClick={() => setShowModal(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shrink-0 transition-colors shadow-md">
            <AlertTriangle className="w-5 h-5" /> Escalate Emergency
          </button>
        </div>
      </div>

      <div className="table-glass">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="table-th pl-6">Time</th>
                <th className="table-th">Patient</th>
                <th className="table-th">Severity</th>
                <th className="table-th">Doctor</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="6" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">Loading...</td></tr>
              ) : emergencies.length === 0 ? (
                <tr><td colSpan="6" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">No active emergencies.</td></tr>
              ) : emergencies.map(em => (
                <tr key={em._id} className="table-tr group">
                  <td className="table-td pl-6 text-xs font-bold text-slate-500">{new Date(em.createdAt).toLocaleTimeString()}</td>
                  <td className="table-td">
                    <p className="font-bold text-slate-800 dark:text-white">{em.patientName}</p>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{em.description}</p>
                  </td>
                  <td className="table-td">
                    <span className={clsx(
                      "px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest flex w-fit items-center gap-1",
                      em.severity === 'Critical' ? "bg-rose-500/10 text-rose-500" : 
                      em.severity === 'High' ? "bg-orange-500/10 text-orange-400" : "bg-amber-500/10 text-amber-500"
                    )}>
                      {em.severity === 'Critical' && <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"/>}
                      {em.severity}
                    </span>
                  </td>
                  <td className="table-td font-semibold text-slate-600 dark:text-slate-300">
                    {em.assignedDoctor ? `Dr. ${em.assignedDoctor.name}` : 'Unassigned'}
                  </td>
                  <td className="table-td">
                    <span className={clsx(
                      "text-[10px] font-black uppercase tracking-widest",
                      em.status === 'Active' ? "text-orange-500" : "text-emerald-500"
                    )}>
                      {em.status}
                    </span>
                  </td>
                  <td className="table-td pr-6 text-right">
                    {em.status === 'Active' && (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleUpdateStatus(em._id, 'Resolved')} className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">Resolve</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#121217] w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-xl relative">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Escalate Emergency Incident</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Patient Identity</label>
                <input type="text" required className="input-base" value={form.patientName} onChange={e => setForm({...form, patientName: e.target.value})} placeholder="Jane Doe" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Description</label>
                <input type="text" required className="input-base" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="e.g. MVA, Cardiac Arrest" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Severity</label>
                  <select className="input-base" value={form.severity} onChange={e => setForm({...form, severity: e.target.value})}>
                    {['Critical', 'High', 'Moderate', 'Low'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Specialist</label>
                  <select className="input-base" value={form.assignedDoctor} onChange={e => setForm({...form, assignedDoctor: e.target.value})}>
                    <option value="">-- Auto-Dispatch --</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors shadow-md">Trigger Alert</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Emergency;

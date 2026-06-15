import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { UserPlus, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const Admissions = () => {
  const { refreshGlobalState } = useAppContext();
  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [beds, setBeds] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patient: '', doctor: '', ward: 'General', type: 'General', bedId: '' });

  const fetchData = async () => {
    try {
      const [admRes, patRes, bedRes, docRes] = await Promise.all([
        api.get('/admissions'),
        api.get('/patients'),
        api.get('/beds'),
        api.get('/doctors')
      ]);
      setAdmissions(admRes.data);
      setPatients(patRes.data);
      setBeds(bedRes.data);
      setDoctors(docRes.data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admissions', form);
      toast.success('Patient admitted');
      setShowModal(false);
      fetchData();
      refreshGlobalState();
    } catch (err) { toast.error(err.response?.data?.message || 'Error admitting patient'); }
  };

  const handleDischarge = async (id) => {
    try {
      await api.put(`/admissions/${id}/discharge`);
      toast.success('Patient discharged');
      fetchData();
      refreshGlobalState();
    } catch (err) { toast.error('Error discharging'); }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight flex items-center gap-3">
            <UserPlus className="text-blue-500 w-8 h-8" /> Admissions Control
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-semibold">Manage inpatients and wards</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <button onClick={() => setShowModal(true)} className="bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shrink-0 transition-colors shadow-md">
            <Plus className="w-5 h-5" /> Admit Patient
          </button>
        </div>
      </div>

      <div className="table-glass">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="table-th pl-6">Patient</th>
                <th className="table-th">Ward & Bed</th>
                <th className="table-th">Doctor</th>
                <th className="table-th">Type</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="6" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">Loading...</td></tr>
              ) : admissions.length === 0 ? (
                <tr><td colSpan="6" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">No active admissions.</td></tr>
              ) : admissions.map(adm => (
                <tr key={adm._id} className="table-tr group">
                  <td className="table-td pl-6">
                    <p className="font-bold text-slate-800 dark:text-white">{adm.patient?.name || 'Unknown'}</p>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{new Date(adm.admissionDate).toLocaleDateString()}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-bold text-slate-800 dark:text-white">{adm.ward}</p>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Bed: {adm.bed?.bedNumber || 'N/A'}</p>
                  </td>
                  <td className="table-td font-semibold text-slate-600 dark:text-slate-300">Dr. {adm.doctor?.name}</td>
                  <td className="table-td">
                    <span className={clsx(
                      "px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest",
                      adm.type === 'ICU' || adm.type === 'Emergency' ? "bg-rose-500/10 text-rose-500" : "bg-blue-500/10 text-blue-500"
                    )}>
                      {adm.type}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className={clsx(
                      "text-[10px] font-black uppercase tracking-widest",
                      adm.status === 'Admitted' ? "text-emerald-500" : "text-slate-500"
                    )}>
                      {adm.status}
                    </span>
                  </td>
                  <td className="table-td pr-6 text-right">
                    {adm.status === 'Admitted' && (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleDischarge(adm._id)} className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">Discharge</button>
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
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">New Patient Admission</h2>
            <form onSubmit={handleAdmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Select Patient</label>
                <select required className="input-base" value={form.patient} onChange={e => setForm({...form, patient: e.target.value})}>
                  <option value="">-- Choose Patient --</option>
                  {patients.map(p => <option key={p._id} value={p._id}>{p.name} - {p.condition}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Admitting Doctor</label>
                <select required className="input-base" value={form.doctor} onChange={e => setForm({...form, doctor: e.target.value})}>
                  <option value="">-- Assign Doctor --</option>
                  {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.name} ({d.specialization})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Type</label>
                  <select className="input-base" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                    {['General', 'Emergency', 'ICU', 'Maternity'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Ward</label>
                  <select className="input-base" value={form.ward} onChange={e => setForm({...form, ward: e.target.value})}>
                    {['General', 'ICU', 'OPD', 'Pediatric'].map(w => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Bed Allocation (Optional)</label>
                <select className="input-base" value={form.bedId} onChange={e => setForm({...form, bedId: e.target.value})}>
                  <option value="">-- No Bed Assigned --</option>
                  {beds.filter(b => b.status === 'Available').map(b => <option key={b._id} value={b._id}>{b.ward} - Bed {b.bedNumber}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl transition-colors shadow-md">Confirm Admission</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Admissions;

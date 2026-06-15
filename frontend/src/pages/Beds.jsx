import React, { useState, useEffect } from 'react';
import api from '../api';
import { BedDouble, Plus, Search, CheckCircle, Activity, Settings2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const Beds = () => {
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ bedNumber: '', ward: 'General', type: 'General' });

  const fetchData = async () => {
    try {
      const { data } = await api.get('/beds');
      setBeds(data);
    } catch (err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateBed = async (e) => {
    e.preventDefault();
    if (!form.bedNumber) {
      toast.error('Bed Number is required');
      return;
    }
    try {
      await api.post('/beds', form);
      toast.success(`Bed ${form.bedNumber} added successfully`);
      setShowModal(false);
      setForm({ bedNumber: '', ward: 'General', type: 'General' });
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error adding bed. Make sure the ID is unique.'); }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/beds/${id}`, { status });
      toast.success(`Bed marked as ${status}`);
      fetchData();
    } catch (err) { toast.error('Error updating status'); }
  };

  const availableBeds = beds.filter(b => b.status === 'Available').length;
  const occupiedBeds = beds.filter(b => b.status === 'Occupied').length;
  const maintenanceBeds = beds.filter(b => b.status === 'Maintenance').length;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight flex items-center gap-3">
            <BedDouble className="text-indigo-500 w-8 h-8" /> Bed Management
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-semibold">Track and allocate hospital beds</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <button onClick={() => setShowModal(true)} className="bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shrink-0 transition-colors shadow-md">
            <Plus className="w-5 h-5" /> Add Bed
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl"><BedDouble size={24}/></div>
          <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total</p><h3 className="text-2xl font-black dark:text-white">{beds.length}</h3></div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl"><CheckCircle size={24}/></div>
          <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Available</p><h3 className="text-2xl font-black dark:text-white">{availableBeds}</h3></div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl"><Activity size={24}/></div>
          <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Occupied</p><h3 className="text-2xl font-black dark:text-white">{occupiedBeds}</h3></div>
        </div>
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl"><Settings2 size={24}/></div>
          <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Maintenance</p><h3 className="text-2xl font-black dark:text-white">{maintenanceBeds}</h3></div>
        </div>
      </div>

      <div className="table-glass">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="table-th pl-6">Bed Number</th>
                <th className="table-th">Ward</th>
                <th className="table-th">Type</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                <tr><td colSpan="5" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">Loading...</td></tr>
              ) : beds.length === 0 ? (
                <tr><td colSpan="5" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">No beds configured.</td></tr>
              ) : beds.map((bed) => (
                <tr key={bed._id} className="table-tr group">
                  <td className="table-td pl-6 font-bold text-slate-800 dark:text-white">{bed.bedNumber}</td>
                  <td className="table-td font-semibold">{bed.ward}</td>
                  <td className="table-td font-semibold text-slate-500">{bed.type}</td>
                  <td className="table-td">
                    <span className={clsx(
                      "px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest",
                      bed.status === 'Available' ? "bg-emerald-500/10 text-emerald-500" :
                      bed.status === 'Occupied' ? "bg-rose-500/10 text-rose-500" : "bg-amber-500/10 text-amber-500"
                    )}>
                      {bed.status}
                    </span>
                  </td>
                  <td className="table-td pr-6 text-right">
                    <div className="flex justify-end gap-2">
                      {bed.status !== 'Available' && <button onClick={() => handleUpdateStatus(bed._id, 'Available')} className="text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:bg-emerald-500/10 px-2 py-1 rounded">Set Available</button>}
                      {bed.status !== 'Maintenance' && bed.status !== 'Occupied' && <button onClick={() => handleUpdateStatus(bed._id, 'Maintenance')} className="text-[10px] font-black uppercase tracking-widest text-amber-500 hover:bg-amber-500/10 px-2 py-1 rounded">Maintenance</button>}
                    </div>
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
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Add New Bed</h2>
            <form onSubmit={handleCreateBed} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Bed Number</label>
                <input type="text" required className="input-base" value={form.bedNumber} onChange={e => setForm({...form, bedNumber: e.target.value})} placeholder="e.g. ICU-01" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Ward</label>
                <select className="input-base" value={form.ward} onChange={e => setForm({...form, ward: e.target.value})}>
                  {['General Ward A', 'General Ward B', 'ICU', 'Pediatrics', 'Maternity', 'Emergency Ward'].map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Bed Type</label>
                <select className="input-base" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  {['General', 'ICU', 'Emergency', 'Pediatric'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl transition-colors shadow-md">Add Bed</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Beds;

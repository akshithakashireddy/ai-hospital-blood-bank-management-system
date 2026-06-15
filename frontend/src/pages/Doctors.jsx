import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, UserPlus, Clock, Mail, ShieldAlert } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const Doctors = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', specialization: '', contact: '', workingHours: '' });

  const fetchDoctors = async () => {
    try {
      const { data } = await api.get('/doctors');
      setDoctors(data);
    } catch (e) { toast.error("Failed to load Doctors"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDoctors(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctors', { ...form, image: `https://i.pravatar.cc/150?u=${form.email}`});
      toast.success("Doctor added to Staff");
      setShowModal(false);
      setForm({ name: '', email: '', password: '', specialization: '', contact: '', workingHours: '' });
      fetchDoctors();
    } catch(err) { 
        console.error(err);
        toast.error(err.response?.data?.message || "Error adding Doctor"); 
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm("Remove Doctor from System?")) return;
    try {
      await api.delete(`/doctors/${id}`);
      toast.success("Doctor Removed");
      fetchDoctors();
    } catch(err) { toast.error("Error removing Doctor"); }
  };

  if (user?.role !== 'Admin') {
    return (
      <div className="flex flex-col items-center justify-center p-20 text-center text-slate-500">
        <ShieldAlert className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-600 dark:text-slate-300 mb-2">Access Denied</h2>
        <p>You need Administrator privileges to view HR & Staff Management.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">Doctor Management</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Manage clinical staff profiles and credentials.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-2">
           <UserPlus className="w-5 h-5"/> Onboard Doctor
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse"/>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
           {doctors.map(doc => (
              <div key={doc._id} className="glass-card overflow-hidden group">
                <div className="h-24 bg-gradient-to-r from-teal-500 to-blue-600 relative">
                   <img src={doc.image || `https://ui-avatars.com/api/?name=${doc.name}&background=0d9488&color=fff`} alt={doc.name} className="absolute -bottom-10 left-6 border-4 border-white dark:border-[#1e293b] w-20 h-20 rounded-2xl object-cover bg-white" />
                   <button onClick={() => handleDelete(doc._id)} className="absolute top-3 right-3 bg-red-500/80 hover:bg-red-600 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                     Delete
                   </button>
                </div>
                <div className="p-6 pt-12">
                   <h3 className="text-xl font-black text-slate-800 dark:text-white truncate">{doc.name}</h3>
                   <span className="inline-block bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-bold px-2.5 py-1 rounded border border-blue-200 dark:border-blue-800 my-2">{doc.specialization || 'General'}</span>
                   <div className="space-y-2 mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                     <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400"/> {doc.email}</p>
                     <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-slate-400"/> {doc.workingHours || 'Standard Hours'}</p>
                   </div>
                </div>
              </div>
           ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Add Doctor</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <input required type="text" placeholder="Full Name (e.g., Dr. House)" className="input-base" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              <input required type="email" placeholder="Email Login" className="input-base" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              <input required type="password" placeholder="Temporary Password" className="input-base" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <input required type="text" placeholder="Specialty" className="input-base" value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})} />
                <input type="text" placeholder="Hours (09AM - 05PM)" className="input-base" value={form.workingHours} onChange={e => setForm({...form, workingHours: e.target.value})} />
              </div>
              <div className="flex gap-3 mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold transition-colors shadow">Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Doctors;

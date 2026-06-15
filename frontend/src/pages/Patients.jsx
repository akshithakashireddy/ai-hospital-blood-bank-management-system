import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { Plus, Search, Trash2, Edit2, ArrowRight } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const Patients = () => {
  const { user } = useAuth();
  const { refreshGlobalState } = useAppContext();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('search') || '';
  });
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', age: '', gender: 'Male', condition: '', ward: 'General', riskLevel: 'Low' });
  const [editPatientId, setEditPatientId] = useState(null);

  const fetchPatients = async () => {
    try {
      const { data } = await api.get('/patients');
      setPatients(data);
    } catch (err) { toast.error('Error fetching patients'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPatients(); }, []);

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    try {
      if (editPatientId) {
        await api.put(`/patients/${editPatientId}`, { ...formData, age: Number(formData.age) });
        toast.success('Patient updated successfully');
      } else {
        await api.post('/patients', { ...formData, age: Number(formData.age), assignedDoctor: user._id });
        toast.success('Patient added successfully');
      }
      setShowModal(false);
      setEditPatientId(null);
      setFormData({ name: '', age: '', gender: 'Male', condition: '', ward: 'General', riskLevel: 'Low' });
      fetchPatients();
      refreshGlobalState();
    } catch (err) { 
      console.error(err);
      toast.error(err.response?.data?.message || 'Error saving patient'); 
    }
  };

  const openEditModal = (e, patient) => {
    e.stopPropagation();
    setEditPatientId(patient._id);
    setFormData({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      condition: patient.condition || '',
      ward: patient.ward || 'General',
      riskLevel: patient.riskLevel || 'Low'
    });
    setShowModal(true);
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this patient and ALL medical records immediately?')) return;
    try {
      await api.delete(`/patients/${id}`);
      toast.success('Patient deleted');
      fetchPatients();
      refreshGlobalState();
    } catch (err) { toast.error('Error deleting patient'); }
  };

  const filteredPatients = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight">Patient Directory</h1>
          <p className="text-slate-500 dark:text-slate-400 font-semibold">View profiles, medical histories, and run AI risk triage checks.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text" placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-base pl-10"
            />
          </div>
          {(user?.role === 'Admin' || user?.role === 'Doctor') && (
            <button onClick={() => setShowModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shrink-0 transition-colors shadow-md">
              <Plus className="w-5 h-5" /> Admitting
            </button>
          )}
        </div>
      </div>

      <div className="table-glass">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="table-th pl-6">Patient Info</th>
                <th className="table-th text-center">Ward</th>
                <th className="table-th text-center">AI Triage Risk</th>
                <th className="table-th text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                [1,2,3,4].map(n => (
                  <tr key={n}>
                     <td className="p-6" colSpan="4"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-full"></div></td>
                  </tr>
                ))
              ) : filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-slate-900/50">No patients match your search.</td>
                </tr>
              ) : filteredPatients.map((p) => (
                <tr key={p._id} onClick={() => navigate(`/patients/${p._id}`)} className="table-tr cursor-pointer group">
                  <td className="table-td pl-6">
                     <p className="font-bold text-slate-800 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 text-base">{p.name}</p>
                     <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">{p.age} y/o • {p.gender} • <span className="text-teal-600 dark:text-teal-400 font-bold capitalize">{p.condition}</span></p>
                  </td>
                  <td className="table-td text-center">
                     <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${p.ward === 'ICU' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>{p.ward}</span>
                  </td>
                  <td className="table-td text-center">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border ${
                      p.riskLevel === 'High' ? 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-900/50' :
                      p.riskLevel === 'Medium' ? 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-900/50' :
                      'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-900/50'
                    }`}>
                      {p.riskLevel} 
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1 font-bold">{p.riskScore}% Factor</p>
                  </td>
                  <td className="table-td pr-6 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {(user?.role === 'Admin' || user?.role === 'Doctor') && (
                        <>
                          <button onClick={(e) => openEditModal(e, p)} className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={(e) => handleDelete(e, p._id)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/patients/${p._id}`); }} className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-lg transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </button>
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
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">
              {editPatientId ? 'Edit Patient' : 'Register New Patient'}
            </h2>
            <form onSubmit={handleCreateOrUpdate} className="space-y-4">
              <input required type="text" placeholder="Legal Name" className="input-base" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" placeholder="Age" className="input-base" value={formData.age} onChange={(e) => setFormData({...formData, age: e.target.value})} />
                <select className="input-base" value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value})}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <input required type="text" className="input-base" placeholder="Condition (e.g. Asthma)" value={formData.condition} onChange={(e) => setFormData({...formData, condition: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                 <select className="input-base" value={formData.ward} onChange={(e) => setFormData({...formData, ward: e.target.value})}>
                   <option>General</option><option>ICU</option><option>OPD</option>
                 </select>
                 <select className="input-base" value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                    <option>Stable</option><option>Critical</option><option>Recovering</option>
                 </select>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold transition-colors shadow">Commit Admission</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;

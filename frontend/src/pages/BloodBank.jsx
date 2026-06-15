import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { Droplet, Plus, Trash2, Edit2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const BloodBank = () => {
  const { user } = useAuth();
  const { refreshGlobalState } = useAppContext();
  const [inventory, setInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inventory'); // inventory, requests, donors

  const [showModal, setShowModal] = useState(false);
  const [donorForm, setDonorForm] = useState({ name: '', age: '', bloodGroup: 'A+', contact: '' });

  const [showReqModal, setShowReqModal] = useState(false);
  const [reqForm, setReqForm] = useState({ patient: '', bloodGroup: 'A+', unitsRequired: 1, urgency: 'Normal' });
  const [patients, setPatients] = useState([]);

  // Stock edit states
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [stockChangeVal, setStockChangeVal] = useState(0);

  const fetchData = async () => {
    try {
      const [invRes, reqRes] = await Promise.all([
        api.get('/blood'),
        api.get('/blood/request')
      ]);
      setInventory(invRes.data);
      setRequests(reqRes.data);
      if (user?.role === 'Admin' || user?.role === 'Doctor') {
        const donorRes = await api.get('/donors');
        setDonors(donorRes.data);
        const ptRes = await api.get('/patients');
        setPatients(ptRes.data);
      }
    } catch (err) { console.error('Error fetching Blood Bank data', err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [user]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/blood/request/${id}/status`, { status });
      toast.success(`Request marked as ${status}`);
      fetchData();
      refreshGlobalState();
    } catch (err) { toast.error(err.response?.data?.message || 'Error updating request'); }
  };

  const handleCreateDonor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/donors', donorForm);
      toast.success('Donor registered successfully');
      setDonorForm({ name: '', age: '', bloodGroup: 'A+', contact: '' });
      setShowModal(false);
      fetchData();
      refreshGlobalState();
    } catch(err) { toast.error('Failed to add donor'); }
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!reqForm.patient) return toast.error('Select a patient');
    try {
      await api.post('/blood/request', reqForm);
      toast.success('Blood request submitted');
      setReqForm({ patient: '', bloodGroup: 'A+', unitsRequired: 1, urgency: 'Normal' });
      setShowReqModal(false);
      fetchData();
      refreshGlobalState();
    } catch(err) { toast.error('Failed to submit request'); }
  };

  const handleUpdateStock = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/blood/${selectedStock._id}`, { unitsAvailable: Number(stockChangeVal) });
      toast.success('Inventory units updated successfully');
      setShowStockModal(false);
      fetchData();
      refreshGlobalState();
    } catch(err) {
      toast.error('Failed to update inventory stock');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight flex items-center gap-3">
            <Droplet className="text-red-500 w-8 h-8" /> Blood Bank
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-semibold">Inventory, requests, and donors</p>
        </div>
        
        {/* Contextual Action Button based on Tab */}
        <div className="flex gap-4 w-full md:w-auto">
          {activeTab === 'donors' && (user?.role === 'Admin' || user?.role === 'Doctor') && (
            <button onClick={() => setShowModal(true)} className="bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shrink-0 transition-colors shadow-md">
              <Plus className="w-5 h-5" /> Add Donor
            </button>
          )}
          {activeTab === 'requests' && (user?.role === 'Doctor' || user?.role === 'Admin') && (
            <button onClick={() => setShowReqModal(true)} className="bg-teal-500 hover:bg-teal-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold shrink-0 transition-colors shadow-md">
              <Plus className="w-5 h-5" /> New Request
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-200 dark:bg-slate-800/80 p-1 rounded-xl w-fit">
        {['inventory', 'requests', 'donors'].map(tab => (
          <button 
            key={tab} onClick={() => setActiveTab(tab)}
            className={clsx(
              "px-6 py-2 rounded-lg font-bold capitalize transition-colors",
              activeTab === tab 
                ? 'bg-white dark:bg-[#1c1c21] text-slate-800 dark:text-white shadow-sm' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="table-glass mt-6">
        <div className="overflow-x-auto">
          
          {/* Inventory Tab */}
          {activeTab === 'inventory' && (
            <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
              {inventory.map(item => (
                <div key={item._id} className="bg-white dark:bg-[#1c1c21] border border-slate-200 dark:border-white/5 rounded-2xl p-6 relative flex flex-col hover:border-slate-300 dark:hover:border-white/10 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-4xl font-black text-slate-800 dark:text-white">{item.bloodGroup}</h3>
                    {user?.role === 'Admin' && (
                      <button onClick={() => { setSelectedStock(item); setStockChangeVal(item.unitsAvailable); setShowStockModal(true); }} className="p-2 bg-slate-50 dark:bg-white/5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors" title="Edit Stock">
                        <Edit2 size={16} />
                      </button>
                    )}
                  </div>
                  <div className="mt-auto">
                    <p className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-1">
                      {item.unitsAvailable} <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Units</span>
                    </p>
                    <div className="w-full bg-slate-100 dark:bg-white/5 h-2 rounded-full mt-3 overflow-hidden">
                      <div 
                        className={clsx("h-full rounded-full transition-all", item.unitsAvailable <= item.threshold ? 'bg-red-500' : 'bg-emerald-500')} 
                        style={{ width: `${Math.min(100, (item.unitsAvailable / (item.threshold * 3)) * 100)}%` }} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Requests Tab */}
          {activeTab === 'requests' && (
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th className="table-th pl-6">Patient</th>
                  <th className="table-th">Blood Type</th>
                  <th className="table-th">Units</th>
                  <th className="table-th">Urgency</th>
                  <th className="table-th">Date</th>
                  <th className="table-th">Status</th>
                  {(user?.role === 'Admin') && <th className="table-th text-right pr-6">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {requests.length === 0 ? (
                   <tr><td colSpan="7" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">No requests found.</td></tr>
                ) : requests.map(req => (
                  <tr key={req._id} className="table-tr">
                    <td className="table-td pl-6 font-bold text-slate-800 dark:text-white">{req.patient?.name || 'Unknown'}</td>
                    <td className="table-td font-black text-red-500">{req.bloodGroup}</td>
                    <td className="table-td">{req.unitsRequired} units</td>
                    <td className="table-td">
                      <span className={clsx(
                        "px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest",
                        req.urgency === 'Critical' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                      )}>
                        {req.urgency}
                      </span>
                    </td>
                    <td className="table-td text-sm text-slate-500">{new Date(req.createdAt).toISOString().split('T')[0]}</td>
                    <td className="table-td">
                      <span className={clsx(
                        "px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest",
                        req.status === 'Approved' ? "bg-emerald-500/10 text-emerald-500" : 
                        req.status === 'Rejected' ? "bg-red-500/10 text-red-500" : "bg-amber-500/10 text-amber-500"
                      )}>
                        {req.status}
                      </span>
                    </td>
                    {(user?.role === 'Admin') && (
                      <td className="table-td pr-6 text-right">
                        {req.status === 'Pending' && (
                           <div className="flex justify-end gap-2">
                             <button onClick={() => handleUpdateStatus(req._id, 'Approved')} className="bg-teal-500 hover:bg-teal-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">Approve</button>
                             <button onClick={() => handleUpdateStatus(req._id, 'Rejected')} className="bg-slate-200 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 text-slate-700 dark:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">Reject</button>
                           </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Donors Tab */}
          {activeTab === 'donors' && (
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th className="table-th pl-6">Name</th>
                  <th className="table-th">Blood Type</th>
                  <th className="table-th">Phone</th>
                  <th className="table-th">Last Donated</th>
                  <th className="table-th">Eligible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {donors.length === 0 ? (
                  <tr><td colSpan="5" className="p-12 text-center text-slate-500 font-bold bg-slate-50 dark:bg-[#1c1c21]/30">No donors found.</td></tr>
                ) : donors.map(donor => (
                  <tr key={donor._id} className="table-tr">
                    <td className="table-td pl-6 font-bold text-slate-800 dark:text-white">{donor.name}</td>
                    <td className="table-td font-black text-red-500">{donor.bloodGroup}</td>
                    <td className="table-td">{donor.contact}</td>
                    <td className="table-td text-sm text-slate-500">{donor.lastDonationDate ? new Date(donor.lastDonationDate).toISOString().split('T')[0] : 'N/A'}</td>
                    <td className="table-td">
                      <span className="bg-emerald-500/10 text-emerald-500 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest">
                        Eligible
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

        </div>
      </div>

      {/* Add Donor Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#121217] w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-xl relative">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Add New Donor</h2>
            <form onSubmit={handleCreateDonor} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Full Name</label>
                <input type="text" required className="input-base" value={donorForm.name} onChange={e => setDonorForm({...donorForm, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Age</label>
                  <input type="number" required className="input-base" value={donorForm.age} onChange={e => setDonorForm({...donorForm, age: e.target.value})} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Blood Type</label>
                  <select className="input-base" value={donorForm.bloodGroup} onChange={e => setDonorForm({...donorForm, bloodGroup: e.target.value})}>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Phone Number</label>
                <input type="text" required className="input-base" value={donorForm.contact} onChange={e => setDonorForm({...donorForm, contact: e.target.value})} />
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl transition-colors shadow-md">Add Donor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Request Modal */}
      {showReqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#121217] w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-xl relative">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">New Blood Request</h2>
            <form onSubmit={handleCreateRequest} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Patient</label>
                <select className="input-base" value={reqForm.patient} onChange={e => setReqForm({...reqForm, patient: e.target.value})}>
                  <option value="">-- Select Patient --</option>
                  {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Blood Type</label>
                  <select className="input-base" value={reqForm.bloodGroup} onChange={e => setReqForm({...reqForm, bloodGroup: e.target.value})}>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Units Required</label>
                  <input type="number" min="1" required className="input-base" value={reqForm.unitsRequired} onChange={e => setReqForm({...reqForm, unitsRequired: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Urgency</label>
                <select className="input-base" value={reqForm.urgency} onChange={e => setReqForm({...reqForm, urgency: e.target.value})}>
                  {['Normal', 'Urgent', 'Emergency'].map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowReqModal(false)} className="flex-1 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl transition-colors shadow-md">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Update Stock Modal */}
      {showStockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#121217] w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-xl relative">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Update Inventory: {selectedStock?.bloodGroup}</h2>
            <form onSubmit={handleUpdateStock} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Units Available</label>
                <input type="number" min="0" required className="input-base" value={stockChangeVal} onChange={e => setStockChangeVal(e.target.value)} />
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowStockModal(false)} className="flex-1 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl transition-colors shadow-md">Update Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default BloodBank;

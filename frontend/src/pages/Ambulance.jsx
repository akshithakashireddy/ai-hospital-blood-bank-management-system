import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Phone, User, Activity, MoreVertical, Search, Navigation, Plus, X, Trash2 } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const Ambulance = () => {
  const [fleet, setFleet] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [selectedAmbulance, setSelectedAmbulance] = useState(null);
  const [formData, setFormData] = useState({ plateNumber: '', driverName: '', contactNumber: '', location: 'Hospital Main Gate' });
  const [dispatchData, setDispatchData] = useState({ status: 'Active', location: '' });

  const fetchFleet = async () => {
    try {
      const { data } = await api.get('/ambulance');
      setFleet(data);
    } catch (err) { toast.error("Fleet telemetry unavailable"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFleet(); }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await api.post('/ambulance', formData);
      toast.success("Vehicle registered to fleet");
      setShowModal(false);
      fetchFleet();
    } catch (err) { toast.error("Registration failure"); }
  };

  const handleDispatchUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/ambulance/${selectedAmbulance._id}`, dispatchData);
      toast.success("Fleet status synchronized");
      setIsDispatching(false);
      fetchFleet();
    } catch (err) { toast.error("Dispatch failure"); }
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Remove vehicle from active fleet?")) return;
    try {
      await api.delete(`/ambulance/${id}`);
      toast.success("Vehicle decommissioned");
      fetchFleet();
    } catch (err) { toast.error("Removal failed"); }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 flex items-center gap-3">
            <Truck className="w-8 h-8 text-rose-600 dark:text-rose-400" />
            Ambulance Dispatch
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-semibold tracking-tight">Real-time emergency vehicle tracking and fleet logistics.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-rose-600/20 transition-all flex items-center gap-2">
           <Plus className="w-5 h-5" /> Register Vehicle
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
         <div className="bg-white dark:bg-[#1e293b] p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="bg-rose-100 dark:bg-rose-900/30 p-4 rounded-2xl">
               <Truck className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Fleet</p>
               <p className="text-2xl font-black text-slate-800 dark:text-white">{fleet.length}</p>
            </div>
         </div>
         <div className="bg-white dark:bg-[#1e293b] p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-4">
            <div className="bg-emerald-100 dark:bg-emerald-900/30 p-4 rounded-2xl">
               <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">On Service</p>
               <p className="text-2xl font-black text-slate-800 dark:text-white">{fleet.filter(v => v.status === 'Active').length}</p>
            </div>
         </div>
         <div className="lg:col-span-4 h-64 bg-slate-100 dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 relative overflow-hidden flex items-center justify-center p-8 text-center">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)]"></div>
            <div className="relative z-10">
               <Navigation className="w-12 h-12 text-rose-500 mx-auto mb-4 animate-bounce" />
               <h3 className="text-lg font-bold text-slate-800 dark:text-white uppercase tracking-tight">System GPS Active</h3>
               <p className="text-slate-500 font-semibold mt-2 text-sm uppercase tracking-widest">Global Fleet Telemetry Engaged</p>
            </div>
         </div>
      </div>

      <div className="bg-white dark:bg-[#1e293b] p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
         <h2 className="text-xl font-black text-slate-800 dark:text-white mb-6 uppercase tracking-tight px-2">Fleet Directory</h2>
         {loading ? (
             <div className="space-y-4">
                {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800/50 rounded-2xl animate-pulse" />)}
             </div>
         ) : (
             <div className="space-y-4">
                {fleet.length === 0 ? <p className="text-slate-500 italic p-6 text-center">No vehicles in current directory.</p> : fleet.map(v => (
                   <div key={v._id} className="flex flex-col md:flex-row md:items-center justify-between p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 hover:border-rose-400 transition-all group">
                      <div className="flex gap-6 items-center flex-1">
                         <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-center text-rose-500 font-black text-sm shadow-sm group-hover:scale-105 transition-transform uppercase">
                            {v.plateNumber.slice(-3)}
                         </div>
                         <div>
                            <h4 className="font-black text-slate-800 dark:text-white uppercase tracking-tight text-lg">{v.plateNumber}</h4>
                            <div className="flex flex-wrap items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-500 mt-1">
                               <span className="flex items-center gap-1 text-rose-500"><MapPin className="w-3 h-3" /> {v.location}</span>
                               <span className="flex items-center gap-1"><User className="w-3 h-3" /> {v.driverName || 'No Driver'}</span>
                            </div>
                         </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4 md:mt-0 justify-between md:justify-end">
                         <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Telemetry Status</p>
                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${v.status === 'Active' ? 'bg-rose-100 text-rose-600' : v.status === 'Maintenance' ? 'bg-orange-100 text-orange-600' : 'bg-slate-200 text-slate-500'}`}>
                               {v.status}
                            </span>
                         </div>
                         <div className="flex gap-2">
                            <button onClick={() => { setSelectedAmbulance(v); setDispatchData({ status: v.status, location: v.location }); setIsDispatching(true); }} className="p-3 bg-white dark:bg-slate-800 hover:bg-rose-500 hover:text-white border border-slate-100 dark:border-slate-700 rounded-xl transition-all shadow-sm">
                               <Navigation className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleRemove(v._id)} className="p-3 bg-white dark:bg-slate-800 hover:bg-red-500 hover:text-white border border-slate-100 dark:border-slate-700 rounded-xl transition-all shadow-sm">
                               <Trash2 className="w-4 h-4" />
                            </button>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
         )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-[#1e293b] w-full max-w-lg rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Register Vehicle</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Plate Number</label>
                  <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border-none p-4 rounded-xl font-bold text-slate-800 dark:text-white outline-none" placeholder="e.g., AMB-2024" value={formData.plateNumber} onChange={e => setFormData({ ...formData, plateNumber: e.target.value })} />
                </div>
                <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Assigned Driver</label>
                    <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border-none p-4 rounded-xl font-bold text-slate-800 dark:text-white outline-none" placeholder="Driver Full Name" value={formData.driverName} onChange={e => setFormData({ ...formData, driverName: e.target.value })} />
                </div>
                <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Driver Contact</label>
                    <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border-none p-4 rounded-xl font-bold text-slate-800 dark:text-white outline-none" placeholder="+1 xxx-xxx-xxxx" value={formData.contactNumber} onChange={e => setFormData({ ...formData, contactNumber: e.target.value })} />
                </div>
                <button type="submit" className="w-full bg-rose-600 text-white font-black py-4 rounded-xl shadow-lg shadow-rose-500/20 hover:opacity-90 transition-all uppercase tracking-widest mt-4">
                  Archive Vehicle
                </button>
              </form>
           </div>
        </div>
      )}

      {isDispatching && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-[#1e293b] w-full max-w-lg rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Dispatch Telemetry</h2>
                <button onClick={() => setIsDispatching(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleDispatchUpdate} className="space-y-4">
                <div className="bg-rose-50 dark:bg-rose-900/10 p-4 rounded-2xl mb-6 border border-rose-100 dark:border-rose-900/30">
                    <p className="text-[10px] font-black text-rose-500 uppercase mb-1">Target Vehicle</p>
                    <p className="text-xl font-black text-slate-800 dark:text-white">{selectedAmbulance?.plateNumber}</p>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Operational Status</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-900 border-none p-4 rounded-xl font-bold text-slate-800 dark:text-white outline-none" value={dispatchData.status} onChange={e => setDispatchData({ ...dispatchData, status: e.target.value })}>
                     <option value="Active">Active Dispatch</option>
                     <option value="Stationed">Stationed (Available)</option>
                     <option value="Maintenance">Maintenance Mode</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Current Coordinates/Location</label>
                  <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border-none p-4 rounded-xl font-bold text-slate-800 dark:text-white outline-none" placeholder="Update current location..." value={dispatchData.location} onChange={e => setDispatchData({ ...dispatchData, location: e.target.value })} />
                </div>
                <button type="submit" className="w-full bg-rose-600 text-white font-black py-4 rounded-xl shadow-lg shadow-rose-500/20 hover:opacity-90 transition-all uppercase tracking-widest mt-4">
                  Synchronize Fleet
                </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default Ambulance;

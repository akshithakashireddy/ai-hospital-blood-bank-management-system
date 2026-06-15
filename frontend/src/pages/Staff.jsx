import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Search, Briefcase, Mail, Phone, 
  Trash2, Filter, Clock, CalendarCheck, TrendingUp, ShieldCheck, Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const MetricCard = ({ title, value, subtitle, icon: Icon, colorClass, delay = 0 }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay }}
    className="p-4 rounded-[1.5rem] bg-[#121217] border border-white/5 shadow-xl relative overflow-hidden group hover:border-white/10 transition-all"
  >
    <div className={cn("absolute -right-6 -top-6 w-24 h-24 rounded-full blur-[40px] opacity-20 group-hover:opacity-40 transition-opacity", colorClass)} />
    <div className="flex justify-between items-start mb-3 relative z-10">
      <div className={cn("p-2.5 rounded-xl bg-white/5", colorClass.replace('bg-', 'text-'))}>
        <Icon size={20} strokeWidth={2.5} />
      </div>
    </div>
    <div className="relative z-10">
      <h3 className="text-3xl font-black text-white tracking-tight leading-none mb-1">{value}</h3>
      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{title}</p>
      {subtitle && <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-2">{subtitle}</p>}
    </div>
  </motion.div>
);

const Staff = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: 'Password123!', role: 'Nurse', department: 'Emergency', shift: 'Day', contact: '' });
  const [leaveHandled, setLeaveHandled] = useState(false);

  const fetchStaff = async () => {
    try {
      const { data } = await api.get('/staff');
      setEmployees(data);
    } catch (err) { toast.error("Staff directory unavailable"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchStaff(); }, []);

  const handleOnboard = async (e) => {
    e.preventDefault();
    try {
      await api.post('/staff', formData);
      toast.success("Personnel onboarded successfully");
      setShowModal(false);
      fetchStaff();
    } catch (err) { toast.error(err.response?.data?.message || "Onboarding failed"); }
  };

  const handleOffboard = async (id) => {
    if (!window.confirm("Terminate personnel contract? This action cannot be undone.")) return;
    try {
      await api.delete(`/staff/${id}`);
      toast.success("Personnel offboarded");
      fetchStaff();
    } catch (err) { toast.error("Termination failed"); }
  };

  const filtered = employees.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(searchTerm.toLowerCase()) || e.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'All' || e.department === filterDept;
    return matchesSearch && matchesDept;
  });

  const departments = ['All', 'Emergency', 'Cardiology', 'Neurology', 'Pediatrics', 'Oncology', 'Surgery', 'General'];

  return (
    <div className="max-w-[1600px] mx-auto pb-12 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-primary-500 font-black text-[10px] mb-1 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Operations Command
          </p>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase">Staff Management</h1>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Onboard Staff
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard title="Total Personnel" value={employees.length || 0} icon={Users} colorClass="bg-blue-500" delay={0.1} />
        <MetricCard title="On Duty (Day)" value={employees.filter(e => e.shift === 'Day').length || 0} icon={Clock} colorClass="bg-amber-500" delay={0.2} />
        <MetricCard title="Pending Leave" value="12" subtitle="3 requires approval" icon={CalendarCheck} colorClass="bg-rose-500" delay={0.3} />
        <MetricCard title="Avg Performance" value="94%" subtitle="+2% this month" icon={TrendingUp} colorClass="bg-emerald-500" delay={0.4} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column - Directory (3/4 width) */}
        <div className="lg:col-span-3 space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl relative overflow-hidden">
            
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search staff name or role..." 
                  className="w-full bg-[#09090b] border border-white/5 px-10 py-3 rounded-xl text-sm font-bold text-white placeholder-slate-600 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all" 
                  value={searchTerm} 
                  onChange={e => setSearchTerm(e.target.value)} 
                />
              </div>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 md:pb-0">
                {departments.map(dept => (
                  <button
                    key={dept}
                    onClick={() => setFilterDept(dept)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border",
                      filterDept === dept 
                        ? "bg-primary-600 text-white border-primary-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]" 
                        : "bg-[#09090b] text-slate-500 border-white/5 hover:text-white hover:border-white/10"
                    )}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse border border-white/5" />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.length === 0 ? (
                  <div className="col-span-full py-12 text-center">
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No personnel found.</p>
                  </div>
                ) : filtered.map(e => (
                  <div key={e._id} className="p-5 rounded-2xl border border-white/5 bg-[#09090b] hover:border-white/10 hover:shadow-xl transition-all group relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div className="bg-primary-500/10 p-3 rounded-xl border border-primary-500/20">
                        <Briefcase className="w-5 h-5 text-primary-400" />
                      </div>
                      <span className={cn(
                        "px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest",
                        e.shift === 'Day' ? "bg-amber-500/10 text-amber-500" : "bg-indigo-500/10 text-indigo-400"
                      )}>
                        {e.shift || 'Full-time'}
                      </span>
                    </div>
                    
                    <h3 className="text-base font-black text-white mb-1 uppercase tracking-tight relative z-10">{e.name}</h3>
                    <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mb-1 relative z-10">{e.role}</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-4 relative z-10">{e.department} Dept</p>
                    
                    <div className="space-y-2 pt-4 border-t border-white/5 text-slate-400 relative z-10">
                      <div className="flex items-center gap-3">
                        <Mail className="w-3.5 h-3.5 shrink-0" /> <span className="text-[10px] font-bold truncate">{e.email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-3.5 h-3.5 shrink-0" /> <span className="text-[10px] font-bold">{e.contact || 'No contact'}</span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleOffboard(e._id)} 
                      className="absolute top-4 right-4 p-2 rounded-lg bg-rose-500/10 text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500 hover:text-white z-20"
                      title="Terminate"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column - Intelligence (1/4 width) */}
        <div className="space-y-4">
          
          {/* Shift Schedule Widget */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <h3 className="font-black text-white uppercase tracking-tight text-sm mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" /> Upcoming Shifts
            </h3>
            <div className="space-y-3">
              {[
                { name: 'Dr. Sarah Jenkins', time: '08:00 AM - 04:00 PM', dept: 'Emergency' },
                { name: 'Nurse Michael', time: '02:00 PM - 10:00 PM', dept: 'ICU' },
                { name: 'Dr. Emma Watson', time: '08:00 PM - 04:00 AM', dept: 'Cardiology' },
              ].map((shift, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#09090b] border border-white/5 hover:border-white/10 transition-colors">
                  <p className="text-xs font-black text-white mb-1">{shift.name}</p>
                  <p className="text-[10px] font-bold text-slate-400 mb-1">{shift.time}</p>
                  <p className="text-[9px] font-black uppercase tracking-widest text-primary-500">{shift.dept}</p>
                </div>
              ))}
            </div>
            <button onClick={() => toast.success(`Roster synchronized successfully. Total active duty shift personnel: ${employees.filter(e => e.shift === 'Day').length}`)} className="w-full mt-4 py-2 bg-white/5 hover:bg-white/10 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-all">
              Full Roster
            </button>
          </motion.div>

          {/* Leave Requests Widget */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <h3 className="font-black text-white uppercase tracking-tight text-sm mb-4 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-rose-400" /> Leave Requests
            </h3>
            <div className="space-y-3">
              {!leaveHandled ? (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                  <p className="text-xs font-black text-white mb-1">Nurse Jackson</p>
                  <p className="text-[10px] font-bold text-rose-400/80 mb-2">Sick Leave • Oct 12 - 14</p>
                  <div className="flex gap-2">
                    <button onClick={() => { setLeaveHandled(true); toast.success("Leave Request Approved"); }} className="flex-1 py-1.5 bg-rose-500 text-white text-[9px] font-black uppercase tracking-widest rounded shadow-[0_0_10px_rgba(244,63,94,0.3)]">Approve</button>
                    <button onClick={() => { setLeaveHandled(true); toast.error("Leave Request Denied"); }} className="flex-1 py-1.5 bg-black/20 text-rose-400 border border-rose-500/20 text-[9px] font-black uppercase tracking-widest rounded">Deny</button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest p-4 text-center">No pending requests</p>
              )}
            </div>
          </motion.div>

        </div>
      </div>

      {/* Onboard Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#121217] w-full max-w-xl rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#09090b]">
                <div>
                  <h2 className="text-xl font-black text-white uppercase tracking-tight">Onboard Personnel</h2>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Register new staff to network</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 rounded-xl hover:bg-white/5 text-slate-400 transition-colors">
                  <Trash2 className="w-5 h-5 opacity-0" /> {/* Spacer */}
                  <span className="absolute top-8 right-8 cursor-pointer text-slate-400 hover:text-white" onClick={() => setShowModal(false)}>✕</span>
                </button>
              </div>

              <form onSubmit={handleOnboard} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Full Legal Name</label>
                    <input type="text" required className="w-full bg-[#09090b] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Jane Doe" />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Institutional Email</label>
                    <input type="email" required className="w-full bg-[#09090b] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="jane@hospital.org" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Contact Details</label>
                    <input type="text" className="w-full bg-[#09090b] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} placeholder="+1 (555) 000-0000" />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Role Designation</label>
                    <select className="w-full bg-[#09090b] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 appearance-none" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                      <option value="Nurse">Nurse</option>
                      <option value="Doctor">Doctor</option>
                      <option value="Admin">Administrator</option>
                      <option value="Technician">Technician</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Department</label>
                    <select className="w-full bg-[#09090b] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 appearance-none" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})}>
                      {departments.filter(d=>d!=='All').map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Assigned Shift</label>
                    <select className="w-full bg-[#09090b] border border-white/5 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 appearance-none" value={formData.shift} onChange={e => setFormData({...formData, shift: e.target.value})}>
                      <option value="Day">Day Shift</option>
                      <option value="Night">Night Shift</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Initial Password</label>
                    <input type="text" required className="w-full bg-[#09090b] border border-white/5 rounded-xl px-4 py-3 text-sm text-slate-500 bg-white/5" value={formData.password} readOnly />
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-white/5 flex justify-end gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="px-6 py-3 text-xs font-black uppercase tracking-widest text-white hover:bg-white/5 rounded-xl transition-all">Cancel</button>
                  <button type="submit" className="px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] flex items-center gap-2">
                    <UserPlus className="w-4 h-4" /> Onboard Profile
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Staff;

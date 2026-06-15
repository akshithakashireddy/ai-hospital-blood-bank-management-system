import React, { useState, useEffect } from 'react';
import api from '../api';
import { 
  Bell, AlertTriangle, Droplet, Calendar, HeartPulse, 
  CheckCircle2, Clock, Filter, Trash2, ShieldCheck, Mail, TrendingUp, Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1c1c21] border border-white/10 p-3 rounded-xl shadow-xl text-white backdrop-blur-md">
        <p className="font-bold text-[10px] mb-1 uppercase tracking-widest text-slate-400">{label}</p>
        <p className="font-black text-sm text-indigo-400">Alerts: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const Notifications = () => {
  const [filter, setFilter] = useState('All');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const trendData = [
    { time: 'Mon', alerts: 12 }, { time: 'Tue', alerts: 18 }, { time: 'Wed', alerts: 15 },
    { time: 'Thu', alerts: 25 }, { time: 'Fri', alerts: 14 }, { time: 'Sat', alerts: 8 },
    { time: 'Sun', alerts: 5 }
  ];

  const filtered = (filter === 'All' ? notifications : notifications.filter(n => n.category.toLowerCase() === filter.toLowerCase()))
    .filter(n => n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.message.toLowerCase().includes(searchQuery.toLowerCase()));
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto pb-12 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <p className="text-primary-500 font-black text-[10px] mb-1 uppercase tracking-widest flex items-center gap-2">
            <Mail className="w-4 h-4" /> Global Dispatch
          </p>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase flex items-center gap-3">
            Notifications Center
            {unreadCount > 0 && (
              <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full relative -top-2">
                {unreadCount} NEW
              </span>
            )}
          </h1>
        </div>
        <div className="flex gap-3">
          <button onClick={markAllRead} className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all border border-white/10 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Mark All Read
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Main Column - Notification Timeline (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl relative overflow-hidden flex flex-col h-[700px]">
            
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between gap-4 mb-6 border-b border-white/5 pb-4">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 md:pb-0">
                {['All', 'critical', 'emergency', 'blood', 'appointment'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border",
                      filter === cat 
                        ? "bg-primary-600 text-white border-primary-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]" 
                        : "bg-[#09090b] text-slate-500 border-white/5 hover:text-white hover:border-white/10"
                    )}
                  >
                    {cat === 'All' ? 'All Alerts' : cat}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                {showSearch && (
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search notifications..."
                    className="bg-[#09090b] border border-white/5 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary-500 w-48 transition-all"
                  />
                )}
                <button onClick={() => setShowSearch(!showSearch)} className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest">
                  <Filter className="w-4 h-4" /> Search / Filter
                </button>
              </div>
            </div>

            {/* Timeline */}
            <div className="flex-1 overflow-y-auto space-y-4 scrollbar-hide pr-2">
              <AnimatePresence>
                {filtered.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-center">
                    <Bell className="w-12 h-12 text-white/5 mb-4" />
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No notifications found.</p>
                  </motion.div>
                ) : filtered.map((notif, i) => {
                  let Icon = Bell;
                  let colorClass = 'text-slate-400 bg-slate-400/10 border-slate-400/20';
                  
                  if (notif.category === 'Alert') { Icon = AlertTriangle; colorClass = 'text-rose-500 bg-rose-500/10 border-rose-500/20'; }
                  if (notif.category === 'Task') { Icon = Calendar; colorClass = 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20'; }
                  if (notif.category === 'Message') { Icon = Mail; colorClass = 'text-blue-400 bg-blue-400/10 border-blue-400/20'; }
                  if (notif.category === 'System') { Icon = ShieldCheck; colorClass = 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'; }

                  return (
                  <motion.div 
                    key={notif._id}
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }}
                    className={cn(
                      "p-4 rounded-2xl border transition-all relative overflow-hidden group cursor-pointer",
                      notif.read ? "bg-[#09090b] border-white/5 hover:border-white/10" : "bg-white/5 border-white/10 shadow-lg"
                    )}
                    onClick={() => {
                      if (!notif.read) {
                        api.put(`/notifications/${notif._id}/read`).then(() => fetchNotifications());
                      }
                    }}
                  >
                    {!notif.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500" />}
                    
                    <div className="flex gap-4">
                      <div className={cn("p-3 rounded-xl shrink-0 h-min border", colorClass)}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className={cn("font-bold text-base", notif.read ? "text-slate-300" : "text-white")}>{notif.title}</h3>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
                            <Clock size={10} /> {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 leading-relaxed font-medium">{notif.message}</p>
                      </div>
                      <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => {
                          api.delete(`/notifications/${notif._id}`).then(() => fetchNotifications());
                        }} className="p-2 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-colors border border-rose-500/20" title="Dismiss Alert">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )})}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Right Column - Analytics & Categories (1/3 width) */}
        <div className="space-y-6">
          
          {/* Notification Analytics */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 bottom-0 w-64 h-64 rounded-full blur-[100px] opacity-10 bg-indigo-500 pointer-events-none" />
            <h3 className="font-black text-white uppercase tracking-tight text-sm mb-6 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" /> Alert Volume
            </h3>
            
            <div className="flex justify-between items-end mb-6 relative z-10">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Weekly Alerts</p>
                <p className="text-4xl font-black text-white">89</p>
              </div>
              <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                -12% vs Last Wk
              </div>
            </div>

            <div className="h-40 relative z-10 -mx-2">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={trendData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="alerts" stroke="#6366f1" fillOpacity={1} fill="url(#colorAlerts)" strokeWidth={3} />
                  <RechartsTooltip cursor={{fill: 'transparent', stroke: '#ffffff20', strokeWidth: 1, strokeDasharray: '3 3'}} content={<CustomTooltip />} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Categories Summary */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <h3 className="font-black text-white uppercase tracking-tight text-sm mb-4">Unread By Category</h3>
            <div className="space-y-3">
              {[
                { name: 'Critical Systems', count: 1, color: 'text-rose-500 bg-rose-500/10' },
                { name: 'Emergency Dispatches', count: 1, color: 'text-orange-500 bg-orange-500/10' },
                { name: 'Blood Bank Alerts', count: 1, color: 'text-red-500 bg-red-500/10' },
                { name: 'Appointments', count: 0, color: 'text-indigo-400 bg-indigo-400/10' },
              ].map((cat, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-[#09090b] border border-white/5">
                  <span className="text-xs font-bold text-slate-300">{cat.name}</span>
                  <span className={cn("px-2.5 py-1 rounded-md text-[10px] font-black", cat.color)}>
                    {cat.count}
                  </span>
                </div>
              ))}
            </div>
            <button onClick={() => toast.error('Preferences coming soon')} className="w-full mt-4 py-3 bg-white/5 hover:bg-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all border border-white/10 flex items-center justify-center gap-2">
              <Settings className="w-3.5 h-3.5" /> Manage Preferences
            </button>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default Notifications;

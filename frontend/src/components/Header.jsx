import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, Bell, Menu, UserCircle, Settings, Search, X } from 'lucide-react';
import api from '../api';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const Header = ({ isCollapsed, setIsCollapsed }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [socket, setSocket] = useState(null);

  // Profile & Settings Modals
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [densityUI, setDensityUI] = useState(false);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const { data } = await api.get('/dashboard/alerts');
        setAlerts(data);
      } catch (err) { console.error('Error fetching alerts', err); }
    };
    if (user) fetchAlerts();

    const newSocket = io('http://localhost:5001');
    setSocket(newSocket);
    newSocket.on('new_alert', (newAlert) => {
      setAlerts(prev => [newAlert, ...prev].slice(0, 10));
      if (soundEnabled) {
        toast((t) => (
          <span>
            <b>New Alert:</b> {newAlert.message}
          </span>
        ), { icon: '🔔' });
      }
    });
    return () => newSocket.close();
  }, [user, soundEnabled]);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    toast.success('System preferences updated successfully');
    setShowSettingsModal(false);
  };

  return (
    <header className="h-20 border-b border-slate-200 dark:border-white/5 bg-white/80 dark:bg-[#121217]/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
      <div className="flex items-center gap-6">
        <button onClick={() => setIsCollapsed(!isCollapsed)} className="lg:hidden p-2 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors">
           <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
            Overview
          </h2>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Welcome back, {user?.name}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center relative mr-2">
          <Search className="w-4 h-4 absolute left-3 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search patients..." 
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchVal.trim()) {
                window.location.href = `/patients?search=${encodeURIComponent(searchVal.trim())}`;
              }
            }}
            className="pl-9 pr-4 py-2 bg-slate-100 dark:bg-[#1c1c21] border border-transparent dark:border-white/5 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 w-64 transition-all"
          />
        </div>

        <button 
          onClick={toggleTheme}
          className="p-2.5 rounded-full bg-slate-100 dark:bg-[#1c1c21] text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-primary-500 transition-colors"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <div className="relative">
          <button 
            onClick={() => { setShowDropdown(!showDropdown); setShowProfile(false); }}
            className="p-2.5 rounded-full bg-slate-100 dark:bg-[#1c1c21] text-slate-500 dark:text-slate-400 hover:text-primary-500 dark:hover:text-primary-500 transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-[#121217]" />
            )}
          </button>

          <AnimatePresence>
            {showDropdown && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-4 w-80 bg-white dark:bg-[#1c1c21] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
              >
                <div className="p-4 border-b border-slate-100 dark:border-white/5 flex justify-between items-center bg-slate-50/50 dark:bg-black/20">
                  <h3 className="font-bold text-slate-800 dark:text-white text-sm">Notifications</h3>
                  <span className="text-[10px] bg-primary-500/10 text-primary-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{alerts.length} New</span>
                </div>
                <div className="max-h-80 overflow-y-auto scrollbar-hide">
                  {alerts.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500 font-medium">
                      You're all caught up!
                    </div>
                  ) : (
                    alerts.map((alert, i) => (
                      <div key={i} className="p-4 border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer group">
                        <p className="font-bold text-sm text-slate-800 dark:text-white group-hover:text-primary-500 transition-colors">{alert.type}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{alert.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative border-l border-slate-200 dark:border-white/10 pl-4">
           <button onClick={() => { setShowProfile(!showProfile); setShowDropdown(false); }} className="flex items-center gap-3 text-left outline-none">
              <img src={user?.image || `https://ui-avatars.com/api/?name=${user?.name}&background=6366f1&color=fff&bold=true`} alt="Profile" className="w-9 h-9 rounded-full object-cover shadow-sm bg-primary-100 ring-2 ring-transparent hover:ring-primary-500/30 transition-all" />
              <div className="hidden md:block">
                 <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{user?.name}</p>
                 <p className="text-[10px] uppercase font-black tracking-widest text-primary-500">{user?.role}</p>
              </div>
           </button>

           <AnimatePresence>
             {showProfile && (
               <motion.div 
                 initial={{ opacity: 0, y: 10, scale: 0.95 }}
                 animate={{ opacity: 1, y: 0, scale: 1 }}
                 exit={{ opacity: 0, y: 10, scale: 0.95 }}
                 transition={{ duration: 0.15 }}
                 className="absolute right-0 mt-4 w-48 bg-white dark:bg-[#1c1c21] border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
               >
                 <div className="p-1.5">
                   <button onClick={() => { setShowProfileModal(true); setShowProfile(false); }} className="w-full flex items-center gap-3 p-2.5 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
                     <UserCircle className="w-4 h-4" /> My Profile
                   </button>
                   <button onClick={() => { setShowSettingsModal(true); setShowProfile(false); }} className="w-full flex items-center gap-3 p-2.5 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
                     <Settings className="w-4 h-4" /> Settings
                   </button>
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
        </div>
      </div>

      {/* User Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#121217] w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-xl relative text-left">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">Profile Details</h2>
              <button onClick={() => setShowProfileModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <img src={user?.image || `https://ui-avatars.com/api/?name=${user?.name}&background=6366f1&color=fff&bold=true`} alt="Profile" className="w-16 h-16 rounded-full object-cover shadow-sm bg-primary-100 ring-2 ring-primary-500/20" />
                <div>
                  <h3 className="text-lg font-black text-slate-800 dark:text-white">{user?.name}</h3>
                  <p className="text-xs uppercase font-black tracking-widest text-primary-500">{user?.role}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Email</p>
                  <p className="font-semibold text-slate-800 dark:text-white truncate">{user?.email}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Assigned Shift</p>
                  <p className="font-semibold text-slate-800 dark:text-white">{user?.shift || 'Day Shift'}</p>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <button onClick={() => setShowProfileModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold text-sm transition-colors">Close Profile</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* System Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#121217] w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/10 p-6 shadow-xl relative text-left">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">System Preferences</h2>
              <button onClick={() => setShowSettingsModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">Alert Audio Chime</p>
                  <p className="text-[10px] text-slate-400">Trigger sound notification on critical telemetry</p>
                </div>
                <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500" />
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">High Density Layout</p>
                  <p className="text-[10px] text-slate-400">Reduce padding and text sizes in records view</p>
                </div>
                <input type="checkbox" checked={densityUI} onChange={(e) => setDensityUI(e.target.checked)} className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500" />
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowSettingsModal(false)} className="flex-1 py-2.5 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold rounded-xl text-sm transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-bold rounded-xl text-sm transition-colors shadow-md">Save Settings</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;

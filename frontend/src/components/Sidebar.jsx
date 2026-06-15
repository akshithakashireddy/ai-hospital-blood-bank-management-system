import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HeartPulse, LayoutDashboard, Users, Activity, Droplet,
  LogOut, Stethoscope, Calendar, ChevronLeft, ChevronRight,
  ClipboardList, Truck, BadgePlus, BedDouble, Pill, FlaskConical,
  Receipt, AlertTriangle, Bell, Shield, LineChart, BrainCircuit,
  Package, Building2, UserCircle, Video, MessageSquare, Settings,
  ChevronDown
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState({ clinical: true, ops: true, mgmt: true, system: true });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleGroup = (group) => {
    if (isCollapsed) setIsCollapsed(false);
    setOpenGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const navGroups = [
    {
      id: 'clinical',
      title: 'Clinical',
      items: [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Users, label: 'Patients', path: '/patients' },
        { icon: ClipboardList, label: 'Admissions', path: '/admissions' },
        { icon: Activity, label: 'ICU Vitals', path: '/monitoring' },
        { icon: Calendar, label: 'Appointments', path: '/appointments' },
        { icon: ClipboardList, label: 'Medical Records', path: '/records' },
        { icon: Video, label: 'Telemedicine', path: '/telemedicine' },
      ]
    },
    {
      id: 'ops',
      title: 'Operations',
      items: [
        { icon: BedDouble, label: 'Bed Management', path: '/beds' },
        { icon: Truck, label: 'Ambulance', path: '/ambulance' },
        { icon: AlertTriangle, label: 'Emergency Response', path: '/emergency' },
        { icon: Droplet, label: 'Blood Bank', path: '/bloodbank' },
      ]
    },
    {
      id: 'mgmt',
      title: 'Management',
      items: [
        { icon: Stethoscope, label: 'Doctors', path: '/doctors', adminOnly: true },
        { icon: BadgePlus, label: 'Staff', path: '/staff', adminOnly: true },
      ]
    },
    {
      id: 'system',
      title: 'System & Intelligence',
      items: [
        { icon: BrainCircuit, label: 'AI Risk Prediction', path: '/ai-prediction' },
        { icon: Bell, label: 'Notifications', path: '/notifications' }
      ]
    }
  ];

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      className="bg-[#09090b] border-r border-white/10 flex flex-col h-full shrink-0 relative z-20"
    >
      <div className={cn("p-5 flex items-center border-b border-white/5 h-20", isCollapsed ? 'justify-center' : 'gap-3')}>
        <div className="bg-primary-500/10 p-2.5 rounded-xl shrink-0 border border-primary-500/20 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
          <HeartPulse className="w-6 h-6 text-primary-500" />
        </div>
        {!isCollapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden whitespace-nowrap">
            <h1 className="text-xl font-black text-white leading-tight tracking-tight">Cliniya</h1>
            <p className="text-primary-500 text-[9px] font-black uppercase tracking-widest">Health OS</p>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto overflow-x-hidden scrollbar-hide space-y-4">
        {navGroups.map(group => {
          const visibleItems = group.items.filter(i => !i.adminOnly || user?.role === 'Admin');
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.id} className="space-y-1">
              {!isCollapsed ? (
                <button 
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                >
                  {group.title}
                  <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", !openGroups[group.id] && "-rotate-90")} />
                </button>
              ) : (
                <div className="w-full text-center py-2 mb-2 border-b border-white/5">
                  <span className="text-[8px] font-black uppercase tracking-widest text-slate-600 block truncate px-1">
                    {group.title.substring(0,3)}
                  </span>
                </div>
              )}
              
              <AnimatePresence initial={false}>
                {(openGroups[group.id] || isCollapsed) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="space-y-1 overflow-hidden"
                  >
                    {visibleItems.map((item) => {
                      const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                      
                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          title={isCollapsed ? item.label : ''}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 font-semibold group relative text-sm",
                            isActive
                              ? "text-white"
                              : "text-slate-400 hover:bg-white/5 hover:text-white",
                            isCollapsed ? "justify-center" : ""
                          )}
                        >
                          {isActive && (
                            <motion.div 
                              layoutId="active-nav"
                              className="absolute inset-0 bg-primary-500/20 border border-primary-500/30 rounded-xl"
                              initial={false}
                              transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            />
                          )}
                          <item.icon className={cn("w-[18px] h-[18px] shrink-0 relative z-10 transition-transform", isActive ? "text-primary-400" : "group-hover:scale-110")} />
                          {!isCollapsed && <span className="truncate relative z-10 font-bold">{item.label}</span>}
                        </NavLink>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 bg-[#09090b]">
        <button
          onClick={handleLogout}
          title={isCollapsed ? "Sign Out" : ""}
          className={cn(
            "flex items-center gap-3 px-3 py-3 w-full rounded-xl text-rose-500 hover:bg-rose-500/10 transition-all font-bold",
            isCollapsed ? "justify-center" : ""
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!isCollapsed && <span className="text-sm">Sign Out</span>}
        </button>
      </div>

      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3.5 top-24 bg-[#121217] border border-white/10 rounded-full p-1.5 shadow-xl text-slate-400 hover:text-white hover:bg-primary-600 transition-colors z-30"
      >
        {isCollapsed ? <ChevronRight className="w-3.5 h-3.5"/> : <ChevronLeft className="w-3.5 h-3.5"/>}
      </button>
    </motion.div>
  );
};

export default Sidebar;

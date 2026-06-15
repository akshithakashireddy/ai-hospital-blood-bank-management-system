import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { Trash2, Search, Plus, Calendar, Clock, HeartPulse, Activity, AlertTriangle } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

const Dashboard = () => {
  const { user } = useAuth();
  const { stats: globalStats, loadingStats } = useAppContext();
  const [patients, setPatients] = useState([]);
  const [loadingLocal, setLoadingLocal] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pRes = await api.get('/patients');
        setPatients(pRes.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingLocal(false);
      }
    };
    fetchData();
  }, []);

  const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  if (loadingStats || loadingLocal) return <div className="text-center py-10 font-bold text-slate-500">Loading...</div>;

  const stats = globalStats?.cards || {
    totalPatients: 0,
    icuPatients: 0,
    highRisk: 0,
    todaysAppointments: 0,
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
          Good morning, {user?.role === 'Doctor' ? `Dr. ${user?.name}` : user?.name} 👋
        </h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">{todayStr}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left main area */}
        <div className="col-span-3 space-y-6">
          
          {/* 4 Cards */}
          <div className="grid grid-cols-4 gap-4">
            <div className="glass-card p-6 flex flex-col justify-between h-32">
              <div className="w-3 h-3 rounded-full bg-blue-500 mb-2"></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Total Patients</p>
              <h3 className="text-3xl font-black text-blue-500">{stats.totalPatients}</h3>
            </div>
            <div className="glass-card p-6 flex flex-col justify-between h-32">
              <div className="w-3 h-3 rounded-full bg-rose-500 mb-2"></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">ICU Patients</p>
              <h3 className="text-3xl font-black text-rose-500">{stats.icuPatients}</h3>
            </div>
            <div className="glass-card p-6 flex flex-col justify-between h-32">
              <div className="w-3 h-3 rounded-full bg-orange-500 mb-2"></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">High Risk</p>
              <h3 className="text-3xl font-black text-orange-500">{stats.highRisk}</h3>
            </div>
            <div className="glass-card p-6 flex flex-col justify-between h-32">
              <div className="w-3 h-3 rounded-full bg-emerald-500 mb-2"></div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Today Appts</p>
              <h3 className="text-3xl font-black text-emerald-500">{stats.todaysAppointments}</h3>
            </div>
          </div>

          {/* Recent Patients Table */}
          <div className="table-glass">
            <div className="p-5 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Recent Patients</h2>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th className="table-th pl-6">Patient</th>
                  <th className="table-th">Ward</th>
                  <th className="table-th">Condition</th>
                  <th className="table-th">Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {patients.map(p => {
                  const risk = p.riskLevel || 'LOW';
                  return (
                    <tr key={p._id} className="table-tr">
                      <td className="table-td pl-6 font-bold text-slate-800 dark:text-white">{p.name}</td>
                      <td className="table-td">
                        <span className={clsx("text-[10px] font-black uppercase tracking-widest", p.ward === 'ICU' ? "text-amber-500" : "text-emerald-500")}>
                          {p.ward}
                        </span>
                      </td>
                      <td className="table-td text-slate-600 dark:text-slate-300">{p.condition}</td>
                      <td className="table-td">
                        <span className={clsx(
                          "px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest",
                          risk === 'High' ? "bg-red-500/10 text-red-500" :
                          risk === 'Medium' ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"
                        )}>
                          {risk}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          
          {/* User Profile Card */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 bg-indigo-500 text-white rounded-full flex items-center justify-center font-black text-xl">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="font-black text-slate-800 dark:text-white text-lg">{user?.role === 'Doctor' ? `Dr. ${user?.name}` : user?.name}</h3>
                <p className="text-xs font-bold text-slate-500">{user?.role}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-500 mb-1">Patients</p>
                <p className="text-xl font-black dark:text-white">{stats.totalPatients}</p>
              </div>
              <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-rose-500 mb-1">ICU</p>
                <p className="text-xl font-black dark:text-white">{stats.icuPatients}</p>
              </div>
              <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-1">High Risk</p>
                <p className="text-xl font-black dark:text-white">{stats.highRisk}</p>
              </div>
              <div className="bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Appts</p>
                <p className="text-xl font-black dark:text-white">{stats.todaysAppointments}</p>
              </div>
            </div>
          </div>

          {/* Fleet Status */}
          <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-white/5">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">🚑 Fleet Status</h3>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-300">KA-01-1234</span>
                <span className="text-emerald-500 font-black text-[10px] uppercase tracking-widest">Available</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-300">KA-01-5678</span>
                <span className="text-rose-500 font-black text-[10px] uppercase tracking-widest">On Call</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-300">KA-01-9012</span>
                <span className="text-emerald-500 font-black text-[10px] uppercase tracking-widest">Available</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-300">KA-01-3456</span>
                <span className="text-amber-500 font-black text-[10px] uppercase tracking-widest">Maint...</span>
              </div>
            </div>
          </div>

          {/* Staff on Duty */}
          <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-white/5">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">👥 Staff on Duty</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 text-xs">N</div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Nurse Lakshmi</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">ICU</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 text-xs">R</div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Ramesh Kumar</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Pathology</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 text-xs">A</div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Anil Kapoor</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Admin</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;

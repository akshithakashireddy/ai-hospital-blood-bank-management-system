import React from 'react';
import toast from 'react-hot-toast';
import { 
  BrainCircuit, AlertTriangle, TrendingUp, Activity, 
  HeartPulse, ShieldCheck, Zap, ArrowRight, Info 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, Cell
} from 'recharts';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1c1c21] border border-white/10 p-3 rounded-xl shadow-xl text-white backdrop-blur-md">
        <p className="font-bold text-[10px] mb-1 uppercase tracking-widest text-slate-400">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="font-black text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value}%
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const AIRisk = () => {
  const trendData = [
    { time: '00:00', risk: 15 }, { time: '04:00', risk: 18 }, { time: '08:00', risk: 25 },
    { time: '12:00', risk: 45 }, { time: '16:00', risk: 68 }, { time: '20:00', risk: 85 },
    { time: '24:00', risk: 92 }
  ];

  const radarData = [
    { subject: 'Cardiac', A: 85, fullMark: 100 },
    { subject: 'Respiratory', A: 65, fullMark: 100 },
    { subject: 'Renal', A: 45, fullMark: 100 },
    { subject: 'Neurological', A: 30, fullMark: 100 },
    { subject: 'Hepatic', A: 20, fullMark: 100 },
  ];

  const distributionData = [
    { name: 'Low', count: 850 },
    { name: 'Moderate', count: 320 },
    { name: 'High', count: 85 },
    { name: 'Critical', count: 12 },
  ];

  const COLORS = ['#10b981', '#f59e0b', '#f43f5e', '#7f1d1d'];

  return (
    <div className="max-w-[1600px] mx-auto pb-12 space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-end gap-4">
        <div>
          <p className="text-primary-500 font-black text-[10px] mb-1 uppercase tracking-widest flex items-center gap-2">
            <Zap className="w-4 h-4" /> Neural Engine Online
          </p>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase">AI Risk Prediction</h1>
        </div>
        <div className="flex gap-4">
          <div className="bg-[#121217] border border-white/5 px-6 py-2 rounded-xl flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)] animate-pulse" />
            <span className="text-slate-300 font-bold text-xs">Analyzing 1,248 Patients</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column - High Risk & Distribution (1/4 width) */}
        <div className="space-y-6">
          
          {/* Critical Risk Score Gauge Card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-[#121217] rounded-[2rem] border border-rose-500/20 p-6 shadow-[0_0_30px_rgba(244,63,94,0.1)] relative overflow-hidden text-center">
            <div className="absolute inset-0 bg-gradient-to-b from-rose-500/10 to-transparent pointer-events-none" />
            <BrainCircuit className="w-8 h-8 text-rose-500 mx-auto mb-4" />
            <h3 className="text-rose-500 text-[10px] font-black uppercase tracking-widest mb-2">Hospital Critical Index</h3>
            <p className="text-6xl font-black text-white tracking-tighter mb-2">12</p>
            <p className="text-slate-400 text-xs font-bold">Patients require immediate ICU escalation based on predictive modeling.</p>
          </motion.div>

          {/* Risk Distribution Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <h3 className="font-black text-white uppercase tracking-tight text-sm mb-4">Risk Distribution</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={distributionData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff" opacity={0.05} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={24}>
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Bar>
                  <RechartsTooltip cursor={{fill: 'transparent'}} content={<CustomTooltip />} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

        </div>

        {/* Center Column - Trends & Analytics (2/4 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Patient Health Trend Area Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="font-black text-white uppercase tracking-tight text-lg">Aggregated Risk Trend</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">24-Hour Patient Deterioration Probability</p>
              </div>
              <div className="flex gap-2">
                <span className="bg-rose-500/10 text-rose-500 px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border border-rose-500/20">
                  +12% vs Yesterday
                </span>
              </div>
            </div>

            <div className="h-64 relative z-10">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={trendData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="risk" name="Risk %" stroke="#f43f5e" fillOpacity={1} fill="url(#colorRisk)" strokeWidth={3} />
                  <RechartsTooltip cursor={{fill: 'transparent', stroke: '#ffffff20', strokeWidth: 1, strokeDasharray: '3 3'}} content={<CustomTooltip />} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* AI Insights Panel */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <h3 className="font-black text-white uppercase tracking-tight text-sm mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" /> Automated Clinical Insights
            </h3>
            <div className="space-y-3">
              <div className="bg-[#09090b] border border-white/5 p-4 rounded-xl flex gap-4 items-start">
                <div className="bg-rose-500/10 p-2 rounded-lg text-rose-500 mt-1">
                  <AlertTriangle size={16} />
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm mb-1">Sepsis Protocol Recommended</h4>
                  <p className="text-slate-400 text-xs font-medium leading-relaxed mb-2">
                    Patient PT-8933 exhibits systemic inflammatory response parameters aligning with early-stage sepsis. Predictive model confidence: 94%.
                  </p>
                  <button onClick={() => { window.location.href = `/patients?search=Michael%20Chen`; }} className="text-[10px] font-black uppercase tracking-widest text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1">
                    Review Case <ArrowRight size={12} />
                  </button>
                </div>
              </div>
              <div className="bg-[#09090b] border border-white/5 p-4 rounded-xl flex gap-4 items-start">
                <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500 mt-1">
                  <HeartPulse size={16} />
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm mb-1">Cardiac Output Degradation</h4>
                  <p className="text-slate-400 text-xs font-medium leading-relaxed mb-2">
                    Patient PT-8912 showing sustained micro-arrhythmias. Recommendation: Adjust chronotropic support medications.
                  </p>
                  <button onClick={() => { window.location.href = `/patients?search=Sarah%20Jenkins`; }} className="text-[10px] font-black uppercase tracking-widest text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1">
                    Review Case <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Right Column - High Risk Patients (1/4 width) */}
        <div className="space-y-6">
          
          {/* Radar Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-black text-white uppercase tracking-tight text-sm">Systemic Breakdown</h3>
              <Info className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Risk By Organ System</p>
            
            <div className="h-48 -mx-6">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <RadarChart cx="50%" cy="50%" outerRadius="65%" data={radarData}>
                  <PolarGrid stroke="#ffffff20" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                  <Radar name="Risk %" dataKey="A" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.3} />
                  <RechartsTooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* High Risk List */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl flex flex-col h-full max-h-[400px]">
            <h3 className="font-black text-white uppercase tracking-tight text-sm flex items-center gap-2 mb-6">
              <AlertTriangle className="w-4 h-4 text-rose-500" /> Critical Watchlist
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 scrollbar-hide pr-2">
              {[
                { id: 'PT-8933', name: 'Michael Chen', score: 94, reason: 'Sepsis Risk' },
                { id: 'PT-8912', name: 'Sarah Jenkins', score: 88, reason: 'Arrhythmia' },
                { id: 'PT-8901', name: 'Emma Watson', score: 82, reason: 'Resp. Failure' },
                { id: 'PT-8890', name: 'David Lee', score: 78, reason: 'Renal Decline' },
              ].map((pt, i) => (
                <div key={i} className="bg-[#09090b] p-3 rounded-xl border border-white/5 flex justify-between items-center group cursor-pointer hover:border-rose-500/30 transition-all">
                  <div>
                    <p className="font-bold text-white text-sm">{pt.name}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{pt.reason}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xl font-black text-rose-500">{pt.score}</span>
                    <span className="text-[8px] font-bold uppercase tracking-widest text-slate-600">Risk Score</span>
                  </div>
                </div>
              ))}
            </div>
            
            <button onClick={() => toast.success("Critical WATCHLIST escalation: ICU bed allocation request dispatched for Michael Chen.")} className="w-full mt-4 py-3 bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-[0_0_15px_rgba(244,63,94,0.3)]">
              Escalate to ICU
            </button>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default AIRisk;

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { 
  Video, Phone, PhoneOff, Mic, MicOff, VideoOff, 
  Settings, Users, Clock, Calendar, CheckCircle, 
  Activity, MonitorPlay, ShieldCheck, MoreVertical
} from 'lucide-react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

const Telemedicine = () => {
  const [inCall, setInCall] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);

  return (
    <div className="max-w-[1600px] mx-auto pb-12 space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-end gap-4">
        <div>
          <p className="text-primary-500 font-black text-[10px] mb-1 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> E2E Encrypted Network
          </p>
          <h1 className="text-3xl font-black text-white tracking-tight uppercase">Telemedicine Center</h1>
        </div>
        <div className="flex gap-4">
          <div className="bg-[#121217] border border-white/5 px-6 py-2 rounded-xl flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
            <span className="text-white font-bold text-xs">System Online</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Main Column - Active Session & Analytics (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Call Window */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#121217] rounded-[2rem] border border-white/5 overflow-hidden shadow-2xl relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-500 via-indigo-500 to-emerald-500 opacity-50" />
            
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#09090b]">
              <div className="flex items-center gap-3">
                <MonitorPlay className="w-5 h-5 text-primary-500" />
                <h3 className="text-sm font-black text-white uppercase tracking-tight">Active Consultation</h3>
              </div>
              {inCall && (
                <span className="bg-rose-500/10 text-rose-500 px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border border-rose-500/20 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  04:23 REC
                </span>
              )}
            </div>

            <div className="relative aspect-video bg-[#050505] overflow-hidden group">
              {inCall ? (
                <>
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=2000&auto=format&fit=crop" alt="Patient" className="w-full h-full object-cover opacity-80" />
                  
                  {/* PiP Self View */}
                  <div className="absolute bottom-6 right-6 w-48 aspect-video bg-[#121217] rounded-xl border-2 border-white/10 overflow-hidden shadow-2xl">
                    <img src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2000&auto=format&fit=crop" alt="Doctor" className={cn("w-full h-full object-cover", videoOff && "opacity-0")} />
                    {videoOff && <div className="absolute inset-0 flex items-center justify-center text-slate-500"><VideoOff /></div>}
                  </div>

                  {/* Call Controls Overlay */}
                  <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center gap-4">
                    <button onClick={() => setMicMuted(!micMuted)} className={cn("p-4 rounded-full transition-all backdrop-blur-md", micMuted ? "bg-rose-500 text-white" : "bg-white/10 text-white hover:bg-white/20 border border-white/10")}>
                      {micMuted ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>
                    <button onClick={() => setVideoOff(!videoOff)} className={cn("p-4 rounded-full transition-all backdrop-blur-md", videoOff ? "bg-rose-500 text-white" : "bg-white/10 text-white hover:bg-white/20 border border-white/10")}>
                      {videoOff ? <VideoOff size={24} /> : <Video size={24} />}
                    </button>
                    <button onClick={() => setInCall(false)} className="p-4 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all">
                      <PhoneOff size={24} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-6">
                    <Video className="w-10 h-10 text-primary-400 opacity-50" />
                  </div>
                  <h3 className="text-xl font-black text-white tracking-tight uppercase mb-2">No Active Call</h3>
                  <p className="text-slate-500 text-sm font-medium">Select a patient from the queue to initiate a secure video session.</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Analytics KPI Row */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-[#121217] p-5 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Today's Consults</p>
                <Activity className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-white">24</p>
            </div>
            <div className="bg-[#121217] p-5 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Avg Duration</p>
                <Clock className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-2xl font-black text-white">14m</p>
            </div>
            <div className="bg-[#121217] p-5 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Patient Satisfaction</p>
                <Users className="w-4 h-4 text-rose-500" />
              </div>
              <p className="text-2xl font-black text-white">4.9/5</p>
            </div>
          </div>

        </div>

        {/* Right Column - Queue & Schedule (1/3 width) */}
        <div className="space-y-6">
          
          {/* Waiting Queue */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl flex flex-col h-full max-h-[500px]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-white uppercase tracking-tight text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" /> Waiting Queue
              </h3>
              <span className="bg-white/5 px-2 py-1 rounded text-[10px] font-black text-slate-400">3 Waiting</span>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 scrollbar-hide pr-2">
              {[
                { name: 'Michael Chen', time: '10 mins', issue: 'Follow-up (Cardio)', status: 'ready' },
                { name: 'Sarah Jenkins', time: '15 mins', issue: 'Prescription Refill', status: 'waiting' },
                { name: 'Emma Watson', time: '20 mins', issue: 'Test Results', status: 'waiting' },
              ].map((pt, i) => (
                <div key={i} className="bg-[#09090b] p-4 rounded-xl border border-white/5 hover:border-primary-500/30 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <p className="font-bold text-white text-sm">{pt.name}</p>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1">
                      <Clock size={10} /> {pt.time}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium mb-4">{pt.issue}</p>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setInCall(true)}
                      className={cn(
                        "flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                        pt.status === 'ready' && !inCall
                          ? "bg-primary-600 text-white hover:bg-primary-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]" 
                          : "bg-white/5 text-slate-400 hover:text-white"
                      )}
                    >
                      <Phone size={14} /> Join Call
                    </button>
                    <button onClick={() => { navigator.clipboard.writeText('https://cliniya.health/telemedicine/room/123'); toast.success('Patient meeting link copied to clipboard!'); }} className="px-3 py-2 bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all" title="Copy Meeting Link">
                      <MoreVertical size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Upcoming Schedule */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-[#121217] rounded-[2rem] border border-white/5 p-6 shadow-xl">
            <h3 className="font-black text-white uppercase tracking-tight text-sm mb-4 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" /> Upcoming Schedule
            </h3>
            <div className="space-y-4">
              {[
                { time: '02:00 PM', name: 'Robert Fox', type: 'Initial Consult' },
                { time: '03:30 PM', name: 'Wade Warren', type: 'Mental Health' },
              ].map((apt, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="text-center w-16">
                    <p className="text-white font-black text-xs">{apt.time.split(' ')[0]}</p>
                    <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">{apt.time.split(' ')[1]}</p>
                  </div>
                  <div className="w-1 h-8 bg-white/10 rounded-full" />
                  <div>
                    <p className="text-white font-bold text-sm">{apt.name}</p>
                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-0.5">{apt.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default Telemedicine;

import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Activity, Heart, Wind, Thermometer, User, AlertTriangle } from 'lucide-react';

const Monitoring = () => {
  const [vitals, setVitals] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const newSocket = io('http://localhost:5001');
    setSocket(newSocket);

    newSocket.on('vitals_update', (data) => {
      // The new server.js emits real dynamic database objects reflecting ICU patients!
      setVitals(data);
    });

    return () => newSocket.close();
  }, []);

  const getStatusColor = (type, value) => {
    if (type === 'hr') {
      if (value > 120 || value < 50) return 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20';
      if (value > 100 || value < 60) return 'text-orange-500 bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20';
      return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20';
    }
    if (type === 'o2') {
      if (value < 90) return 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20';
      if (value < 95) return 'text-orange-500 bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/20';
      return 'text-blue-500 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20';
    }
    if (type === 'temp') {
      if (value > 103 || value < 95) return 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20';
      if (value > 100 || value < 97) return 'text-amber-500 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20';
      return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700';
    }
    return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'; // BP Generic
  };

  if(!vitals.length) {
     return (
        <div className="flex flex-col items-center justify-center p-20 text-center">
          <Activity className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-6 animate-pulse" />
          <h2 className="text-2xl font-bold text-slate-600 dark:text-slate-400">Waiting for live ICU Telemetry...</h2>
          <p className="text-slate-500 font-medium">Ensure patients are admitted to the ICU ward via the directory.</p>
        </div>
     )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 tracking-tight flex items-center gap-3">
          <Activity className="w-8 h-8 text-rose-500 animate-pulse" /> ICU Central Monitoring
        </h1>
        <p className="text-slate-500 dark:text-slate-400 font-semibold">Live WebSockets connected directly to critical patient telemetry.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vitals.map((patient) => {
           const hrColor = getStatusColor('hr', patient.vitals.heartRate);
           const o2Color = getStatusColor('o2', patient.vitals.oxygenLevel);
           const tempColor = getStatusColor('temp', patient.vitals.temperature);
           const bpColor = getStatusColor('bp', patient.vitals.bloodPressure);

           // Warn if critical
           const isCritical = patient.vitals.heartRate > 120 || patient.vitals.oxygenLevel < 90;

           return (
            <div key={patient._id} className={`glass-card p-6 border-t-4 transition-all ${isCritical ? 'border-t-rose-500 hover:shadow-rose-500/20 shadow-rose-500/10' : 'border-t-teal-500'}`}>
              <div className="flex justify-between items-start mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                     <User className="w-5 h-5 text-slate-400"/> {patient.name}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase mt-1">ID: {patient._id}</p>
                </div>
                {isCritical && <AlertTriangle className="w-6 h-6 text-rose-500 animate-pulse" />}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className={`p-4 rounded-xl border ${hrColor} relative overflow-hidden group`}>
                  <Heart className="w-16 h-16 absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-black uppercase tracking-widest opacity-70 mb-1">Heart Rate</p>
                  <p className="text-3xl font-black">{patient.vitals.heartRate} <span className="text-sm">bpm</span></p>
                </div>

                <div className={`p-4 rounded-xl border ${o2Color} relative overflow-hidden group`}>
                  <Wind className="w-16 h-16 absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-black uppercase tracking-widest opacity-70 mb-1">SpO2</p>
                  <p className="text-3xl font-black">{patient.vitals.oxygenLevel} <span className="text-sm">%</span></p>
                </div>

                <div className={`p-4 rounded-xl border ${bpColor} relative overflow-hidden group`}>
                  <Activity className="w-16 h-16 absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-black uppercase tracking-widest opacity-70 mb-1">Blood Pres</p>
                  <p className="text-2xl font-black tracking-tight">{patient.vitals.bloodPressure}</p>
                </div>

                <div className={`p-4 rounded-xl border ${tempColor} relative overflow-hidden group`}>
                  <Thermometer className="w-16 h-16 absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-black uppercase tracking-widest opacity-70 mb-1">Temp</p>
                  <p className="text-2xl font-black">{patient.vitals.temperature}°F</p>
                </div>
              </div>
            </div>
           )}
        )}
      </div>
    </div>
  );
};

export default Monitoring;

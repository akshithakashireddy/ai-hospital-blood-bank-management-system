// Medical Imaging & AI Section
import React, { useState, useEffect } from 'react';
import { Brain, Scan, UploadCloud, Images, ActivitySquare, CheckCircle, Clock, HeartPulse } from 'lucide-react';
import toast from 'react-hot-toast';

const Imaging = () => {
  const [queue, setQueue] = useState([
    { id: 1, patient: 'Mohan Rao', type: 'CT Chest', priority: 'Urgent', status: 'processing', progress: 94 },
    { id: 2, patient: 'Priya Menon', type: 'MRI Heart', priority: 'Routine', status: 'processing', progress: 60 },
    { id: 3, patient: 'Raj Kumar', type: 'X-Ray', priority: 'Routine', status: 'complete', progress: 100, confidence: '99.1%' },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setQueue(prevQueue => prevQueue.map(item => {
        if (item.status === 'processing') {
          const newProgress = item.progress + (Math.floor(Math.random() * 5));
          if (newProgress >= 100) {
            return { ...item, progress: 100, status: 'complete', confidence: (95 + Math.random() * 4).toFixed(1) + '%' };
          }
          return { ...item, progress: newProgress };
        }
        return item;
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const models = [
    { name: 'CardioVision AI', desc: 'Heart MRI & CT Segmentation', acc: '98.5%', icon: <HeartPulse className="text-red-500" /> },
    { name: 'NeuroScan Pro', desc: 'Brain Tumor Detection & Volume', acc: '97.2%', icon: <Brain className="text-indigo-500" /> },
    { name: 'PulmoNet', desc: 'Lung Nodule Identification', acc: '99.1%', icon: <Scan className="text-blue-500" /> }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Medical Imaging & AI Analysis</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {models.map((m, i) => (
            <div key={i} className="glass-card p-6 border-t-4 border-t-primary-500 rounded-xl relative overflow-hidden group">
              <div className="absolute top-[-20%] right-[-10%] w-24 h-24 bg-primary-100/50 rounded-full blur-2xl group-hover:bg-primary-200 transition-colors"></div>
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="p-3 bg-white/50 rounded-xl shadow-sm">{m.icon}</div>
                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-lg">Accuracy: {m.acc}</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 relative z-10">{m.name}</h3>
              <p className="text-sm text-gray-500 mt-1 relative z-10">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl w-full relative z-10">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2"><ActivitySquare size={20} className="text-primary-600" /> Live Scan Queue</h3>
          <button onClick={() => toast.error('Upload feature coming soon')} className="bg-white/50 hover:bg-white text-primary-600 px-4 py-2 rounded-xl text-sm font-medium transition-colors border border-gray-200/50 flex items-center gap-2">
            <UploadCloud size={16} /> Upload Scan
          </button>
        </div>
        <div className="space-y-4">
          {queue.map(q => (
            <div key={q.id} className="bg-white/40 p-5 rounded-xl border border-white/60 hover:bg-white/60 transition-colors">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${q.priority === 'Urgent' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                    <Images size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-lg">{q.patient} <span className="text-sm font-normal text-gray-500">&bull; {q.type}</span></h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${q.priority === 'Urgent' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'}`}>{q.priority}</span>
                      {q.status === 'processing' 
                        ? <span className="text-xs text-primary-600 flex items-center font-medium gap-1"><Clock size={12}/> AI Processing</span>
                        : <span className="text-xs text-green-600 flex items-center font-medium gap-1"><CheckCircle size={12}/> Analysis Complete - Conf: {q.confidence}</span>
                      }
                    </div>
                  </div>
                </div>
                {q.status === 'processing' ? (
                  <div className="text-right flex flex-col items-end">
                    <span className="text-lg font-bold text-primary-600">{q.progress}%</span>
                  </div>
                ) : (
                  <button onClick={() => toast.success('Report downloaded')} className="text-sm font-medium text-white bg-primary-600 px-4 py-2 rounded-lg shadow-sm hover:bg-primary-700 transition-colors">View Report</button>
                )}
              </div>
              {q.status === 'processing' && (
                <div className="w-full bg-gray-200/50 rounded-full h-2 mb-1 overflow-hidden">
                  <div className="bg-gradient-to-r from-primary-400 to-indigo-500 h-2 rounded-full transition-all duration-500" style={{ width: `${q.progress}%` }}></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default Imaging;

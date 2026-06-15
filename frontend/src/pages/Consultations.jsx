import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Video, MapPin } from 'lucide-react';

const Consultations = () => {
  const [consultations, setConsultations] = useState([]);

  useEffect(() => {
    const fetchConsultations = async () => {
      try {
        const res = await axios.get('/api/consultations');
        setConsultations(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchConsultations();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Consultations Overview</h2>
      
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/40 shadow-sm backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/50 border-b border-gray-200/50">
                <th className="p-4 font-semibold text-gray-600">Patient</th>
                <th className="p-4 font-semibold text-gray-600">Doctor</th>
                <th className="p-4 font-semibold text-gray-600">Type</th>
                <th className="p-4 font-semibold text-gray-600">Time</th>
                <th className="p-4 font-semibold text-gray-600">Platform</th>
                <th className="p-4 font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {consultations.map(c => (
                <tr key={c.id} className="border-b border-gray-100/50 hover:bg-white/40 transition-colors">
                  <td className="p-4 font-medium text-gray-800 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex justify-center items-center text-xs font-bold">
                      {c.patient.split(' ').map(n=>n[0]).join('')}
                    </div>
                    {c.patient}
                  </td>
                  <td className="p-4 text-gray-600 font-medium">{c.doctor}</td>
                  <td className="p-4 text-gray-600">
                    <span className="flex items-center gap-1.5"><MessageSquare size={14} className="text-gray-400"/> {c.type}</span>
                  </td>
                  <td className="p-4 text-gray-600">{c.time}</td>
                  <td className="p-4">
                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium w-fit ${
                      c.platform === 'Online' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-gray-100 text-gray-600 border border-gray-200'
                    }`}>
                      {c.platform === 'Online' ? <Video size={12} /> : <MapPin size={12} />}
                      {c.platform}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                      c.status === 'Completed' ? 'bg-green-100 text-green-700' : 
                      c.status === 'Ongoing' ? 'bg-yellow-100 text-yellow-700 animate-pulse' : 'bg-blue-100 text-blue-700'
                    }`}>{c.status}</span>
                  </td>
                </tr>
              ))}
              {consultations.length === 0 && (
                <tr><td colSpan="6" className="p-8 text-center text-gray-500">No consultations found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default Consultations;

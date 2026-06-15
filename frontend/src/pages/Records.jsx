import React, { useState, useEffect } from 'react';
import { ClipboardList, FileText, Download, User, Search, Eye, Plus, X, Trash2 } from 'lucide-react';
import api from '../api';
import toast from 'react-hot-toast';

const Records = () => {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [formData, setFormData] = useState({ patientId: '', title: '', file: null });

  const fetchData = async () => {
    try {
      const [recsRes, patsRes] = await Promise.all([
        api.get('/records'),
        api.get('/patients')
      ]);
      setRecords(recsRes.data);
      setPatients(patsRes.data);
    } catch (err) { toast.error("Database connection failure"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formData.file || !formData.patientId || !formData.title) return toast.error("All fields required");
    
    const data = new FormData();
    data.append('report', formData.file);
    data.append('patient', formData.patientId);
    data.append('title', formData.title);

    try {
      await api.post('/records', data);
      toast.success("Medical report archived");
      setShowModal(false);
      setFormData({ patientId: '', title: '', file: null });
      fetchData();
    } catch (err) { toast.error("Upload failed"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this medical record?")) return;
    try {
      await api.delete(`/records/${id}`);
      toast.success("Record deleted");
      fetchData();
    } catch (err) { toast.error("Failed to delete record"); }
  };

  const filtered = records.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-2 flex items-center gap-3">
            <ClipboardList className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            Medical Records Vault
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-semibold tracking-tight">Centralized clinical documentation and patient reports.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-teal-600/20 transition-all flex items-center gap-2">
           <Plus className="w-5 h-5" /> Archive Report
        </button>
      </div>

      <div className="bg-white dark:bg-[#1e293b] p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative mb-8">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
           <input type="text" placeholder="Search by patient name or document title..." className="w-full bg-slate-50 dark:bg-slate-900 border-none px-12 py-4 rounded-2xl font-bold text-slate-800 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500 transition-all outline-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-100 dark:bg-slate-800/50 rounded-3xl animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.length === 0 ? <p className="text-slate-500 italic text-center col-span-3 py-12">No matching clinical records found in the vault.</p> : filtered.map(r => (
               <div key={r._id} className="p-6 rounded-3xl border border-slate-100 dark:border-slate-800 transition-all bg-slate-50/50 dark:bg-slate-900/20 hover:shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                       <FileText className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                    </div>
                    <div className="flex gap-2">
                      <a href={`http://localhost:5001${r.fileUrl}`} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-teal-500 hover:text-white rounded-lg text-slate-400 transition-all">
                         <Download className="w-5 h-5" />
                      </a>
                      <button onClick={() => handleDelete(r._id)} className="p-2 hover:bg-rose-500 hover:text-white rounded-lg text-slate-400 transition-all">
                         <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-black text-slate-800 dark:text-white mb-1 uppercase tracking-tight">{r.title}</h3>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">
                     <User className="w-3 h-3" /> {r.patient?.name || 'Unknown Patient'}
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(r.createdAt).toLocaleDateString()}</p>
                     <button onClick={() => { setSelectedRecord(r); setShowViewer(true); }} className="flex items-center gap-2 text-xs font-black text-teal-600 dark:text-teal-400 hover:opacity-80 transition-opacity">
                        <Eye className="w-4 h-4" /> VIEW REPORT
                     </button>
                  </div>
               </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-[#1e293b] w-full max-w-lg rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Archive Report</h2>
                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleUpload} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Select Patient</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-900 border-none p-4 rounded-xl font-bold text-slate-800 dark:text-white transition-all outline-none" value={formData.patientId} onChange={e => setFormData({ ...formData, patientId: e.target.value })}>
                     <option value="">Choose Patient...</option>
                     {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Report Title</label>
                  <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border-none p-4 rounded-xl font-bold text-slate-800 dark:text-white transition-all outline-none" placeholder="e.g., Blood Test Results" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                </div>
                <div>
                   <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Document File (PDF/Image)</label>
                   <input type="file" onChange={e => setFormData({ ...formData, file: e.target.files[0] })} className="w-full text-xs font-bold text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100" />
                </div>
                <button type="submit" className="w-full bg-teal-600 text-white font-black py-4 rounded-xl shadow-lg shadow-teal-500/20 hover:opacity-90 transition-all uppercase tracking-widest">
                  Process Artifact
                </button>
              </form>
           </div>
        </div>
      )}
      {showViewer && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-[#121217] w-full max-w-5xl rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh]">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">{selectedRecord.title}</h2>
                  <p className="text-xs text-slate-500 font-bold tracking-widest uppercase mt-1">Patient: {selectedRecord.patient?.name}</p>
                </div>
                <button onClick={() => { setShowViewer(false); setSelectedRecord(null); }} className="text-slate-400 hover:text-rose-500 transition-colors p-2 rounded-full hover:bg-rose-50 dark:hover:bg-rose-500/10">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="flex-1 bg-slate-100 dark:bg-[#09090b] rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5 relative flex items-center justify-center min-h-[400px]">
                {selectedRecord.fileUrl.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                  <img src={`http://localhost:5001${selectedRecord.fileUrl}`} alt={selectedRecord.title} className="max-w-full max-h-full object-contain" />
                ) : (
                  <iframe src={`http://localhost:5001${selectedRecord.fileUrl}#toolbar=0`} className="w-full h-full border-none" title="Report Viewer" />
                )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Records;

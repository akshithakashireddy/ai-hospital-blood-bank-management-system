import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { 
  HeartPulse, ShieldCheck, Mail, Lock, 
  ArrowRight, Activity, BrainCircuit, Shield
} from 'lucide-react';
import toast from 'react-hot-toast';

const FeatureBadge = ({ icon: Icon, text }) => (
  <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md border border-white/10 px-4 py-3 rounded-2xl w-fit">
    <div className="bg-primary-500/20 p-2 rounded-xl text-primary-400">
      <Icon size={18} />
    </div>
    <span className="text-white font-bold text-sm tracking-wide">{text}</span>
  </div>
);

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Patient' });
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register: registerUser } = useAuth();
  
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (isLogin) {
        if (!formData.email || !formData.password) throw new Error('Email and password are required');
        await login(formData.email, formData.password);
        toast.success('Secure session established', { icon: '🔐' });
        navigate(from, { replace: true });
      } else {
        if (!formData.name || !formData.email || !formData.password) throw new Error('All fields are required');
        await registerUser(formData.name, formData.email, formData.password, formData.role);
        toast.success('Identity registered successfully', { icon: '✅' });
        setIsLogin(true);
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#09090b] text-white selection:bg-primary-500/30">
      
      {/* Left Side - Brand & Features */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 overflow-hidden border-r border-white/5">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=2664&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#09090b] via-[#09090b]/90 to-primary-900/40 backdrop-blur-[2px]" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="bg-primary-500 p-2.5 rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              <HeartPulse className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black tracking-tight">Cliniya</h1>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <h2 className="text-5xl lg:text-6xl font-black tracking-tighter leading-[1.1] mb-6 uppercase">
              Empowering <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-indigo-300">
                Healthcare
              </span><br/>
              Through <br/>
              Intelligence
            </h2>
            <p className="text-slate-400 text-lg font-medium max-w-md leading-relaxed mb-12">
              Manage patients, appointments, diagnostics, analytics, and hospital operations from a single, unified enterprise platform.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <FeatureBadge icon={ShieldCheck} text="HIPAA Compliant" />
              <FeatureBadge icon={Activity} text="Real-Time Analytics" />
              <FeatureBadge icon={BrainCircuit} text="AI Risk Prediction" />
              <FeatureBadge icon={Shield} text="Enterprise Security" />
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-slate-500 text-sm font-bold uppercase tracking-widest">
          <div className="w-8 h-px bg-slate-700" />
          Powered by Clinliya Healthcare OS v2.0
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/10 rounded-full blur-[120px] pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} 
          animate={{ opacity: 1, scale: 1 }} 
          transition={{ duration: 0.4 }}
          className="w-full max-w-md bg-white/[0.02] backdrop-blur-2xl border border-white/5 p-8 sm:p-10 rounded-[2rem] shadow-2xl relative z-10"
        >
          <div className="mb-10 text-center">
            <h3 className="text-3xl font-black tracking-tight mb-2 uppercase">
              {isLogin ? 'Access System' : 'Create Identity'}
            </h3>
            <p className="text-slate-400 font-medium">
              {isLogin ? 'Enter your credentials to access the secure portal.' : 'Register a new profile in the healthcare network.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Full Legal Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-[#09090b] border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium"
                    placeholder="Dr. John Doe"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Institutional Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-[#09090b] border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium"
                  placeholder="name@hospital.org"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Security Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-[#09090b] border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Access Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className="w-full bg-[#09090b] border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-medium appearance-none"
                >
                  <option value="Patient">Patient</option>
                  <option value="Doctor">Doctor</option>
                  <option value="Admin">System Administrator</option>
                </select>
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between mt-2 px-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-white/10 bg-[#09090b] text-primary-500 focus:ring-primary-500 focus:ring-offset-[#09090b]" />
                  <span className="text-xs font-bold text-slate-400 group-hover:text-slate-300 transition-colors">Remember device</span>
                </label>
                <button type="button" onClick={() => toast.error('Password recovery coming soon')} className="text-xs font-bold text-primary-400 hover:text-primary-300 transition-colors">
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-500 text-white font-black uppercase tracking-widest py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-6 shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Authenticate' : 'Initialize Profile'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {isLogin && (
            <div className="mt-6">
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                <div className="relative bg-[#09090b] px-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Or Continue With</div>
              </div>
              <button type="button" onClick={() => toast.error('Google Sign-In coming soon')} className="mt-6 w-full bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign In With Google
              </button>
            </div>
          )}

          <p className="mt-8 text-center text-sm font-medium text-slate-400">
            {isLogin ? "Don't have access?" : "Already hold a credential?"}{' '}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary-400 font-bold hover:text-primary-300 transition-colors"
            >
              {isLogin ? 'Request Profile' : 'Authenticate'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;

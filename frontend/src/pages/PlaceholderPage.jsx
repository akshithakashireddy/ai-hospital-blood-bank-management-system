import React from 'react';
import { motion } from 'framer-motion';
import { HardHat } from 'lucide-react';

const PlaceholderPage = ({ title }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[70vh] text-center p-8">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-[#121217] p-8 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden max-w-lg w-full"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary-500/10 rounded-full blur-[80px]" />
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-primary-500/10 rounded-2xl flex items-center justify-center mb-6 border border-primary-500/20 text-primary-400">
            <HardHat className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-black text-white mb-4 tracking-tight uppercase">
            {title}
          </h2>
          <p className="text-slate-400 font-medium leading-relaxed">
            This module is currently under construction as part of the Phase 4/5 Enterprise Rollout. 
            Check back soon for high-density analytics and management workflows.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default PlaceholderPage;

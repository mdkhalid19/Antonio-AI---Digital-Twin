
import React, { useState } from 'react';

interface LeadFormProps {
  onClose: () => void;
}

const LeadForm: React.FC<LeadFormProps> = ({ onClose }) => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  if (submitted) {
    return (
      <div className="bg-[#161616] p-12 rounded-[2rem] border border-[#c5a059]/30 text-center space-y-6">
        <div className="w-16 h-16 bg-[#c5a059] rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-3xl font-serif text-white">Engagement Requested</h3>
        <p className="text-zinc-500 font-light">My team will prioritize your inquiry. We typically respond within 24 hours.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#161616] p-12 rounded-[3rem] border border-white/5 w-full max-w-xl shadow-[0_40px_100px_rgba(0,0,0,0.8)]">
      <div className="mb-10 text-center">
        <h3 className="text-4xl font-serif text-white mb-2 tracking-tight">Direct Access.</h3>
        <p className="text-xs font-black uppercase tracking-[0.4em] text-[#c5a059]">Strategic Intervention Inquiries</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Name</label>
            <input required type="text" className="w-full bg-black border border-white/5 rounded-xl px-5 py-4 text-white focus:border-[#c5a059] outline-none transition-all" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Organization</label>
            <input required type="text" className="w-full bg-black border border-white/5 rounded-xl px-5 py-4 text-white focus:border-[#c5a059] outline-none transition-all" />
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Inquiry Focus</label>
          <select className="w-full bg-black border border-white/5 rounded-xl px-5 py-4 text-white focus:border-[#c5a059] outline-none transition-all appearance-none">
            <option>Keynote Speaking (2026 Themes)</option>
            <option>Strategic Transformation Advisory</option>
            <option>Board-Level Intervention</option>
            <option>Executive Academy</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Objective</label>
          <textarea required rows={4} className="w-full bg-black border border-white/5 rounded-xl px-5 py-4 text-white focus:border-[#c5a059] outline-none transition-all resize-none" placeholder="Briefly describe the transformation you are leading..." />
        </div>

        <div className="flex gap-4 pt-6">
          <button 
            type="submit" 
            className="flex-1 px-8 py-5 rounded-full bg-[#c5a059] text-black font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white transition-all shadow-2xl"
          >
            Submit Inquiry
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeadForm;

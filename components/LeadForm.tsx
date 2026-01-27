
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
      <div className="bg-white p-16 rounded-[3rem] border border-zinc-100 text-center space-y-8 shadow-2xl">
        <div className="w-20 h-20 bg-[#c5a059] rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-4xl font-serif text-zinc-900 font-bold">Inquiry Received.</h3>
        <p className="text-zinc-500 font-light max-w-sm mx-auto leading-relaxed">My office will review your request for strategic intervention and contact you within one business day.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-12 md:p-16 rounded-[3rem] border border-zinc-100 w-full max-w-2xl shadow-[0_60px_120px_-20px_rgba(0,0,0,0.1)]">
      <div className="mb-14 text-center">
        <h3 className="text-5xl font-serif text-zinc-900 mb-4 font-bold tracking-tight">Direct Access<span className="text-[#c5a059]">.</span></h3>
        <p className="text-[10px] font-black uppercase tracking-[0.6em] text-zinc-400">Request Strategic Consultation</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400 ml-1">Full Name</label>
            <input required type="text" className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl px-6 py-5 text-zinc-900 focus:border-[#c5a059] outline-none transition-all placeholder:text-zinc-300" placeholder="Your Name" />
          </div>
          <div className="space-y-3">
            <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400 ml-1">Organization</label>
            <input required type="text" className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl px-6 py-5 text-zinc-900 focus:border-[#c5a059] outline-none transition-all placeholder:text-zinc-300" placeholder="Company" />
          </div>
        </div>
        
        <div className="space-y-3">
          <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400 ml-1">Inquiry Focus</label>
          <div className="relative">
            <select className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl px-6 py-5 text-zinc-900 focus:border-[#c5a059] outline-none transition-all appearance-none cursor-pointer">
              <option>Keynote Speaking (Transformation Age Themes)</option>
              <option>Strategic Advisory & Execution</option>
              <option>Project Canvas Implementation</option>
              <option>Executive Development</option>
            </select>
            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400 ml-1">Strategic Objective</label>
          <textarea required rows={4} className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl px-6 py-5 text-zinc-900 focus:border-[#c5a059] outline-none transition-all resize-none placeholder:text-zinc-300" placeholder="Briefly describe the challenge or transformation you are leading..." />
        </div>

        <div className="pt-6">
          <button 
            type="submit" 
            className="w-full py-6 rounded-full bg-zinc-900 text-white font-black text-xs uppercase tracking-[0.5em] hover:bg-[#c5a059] transition-all shadow-2xl shadow-zinc-900/10 active:scale-95"
          >
            Submit Request
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeadForm;

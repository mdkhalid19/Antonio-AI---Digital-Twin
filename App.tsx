
import React, { useState } from 'react';
import VoiceInterface from './components/VoiceInterface';
import LeadForm from './components/LeadForm';
import { KEYNOTE_TOPICS, KNOWLEDGE_SOURCES } from './constants';
import { ApplicationState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<ApplicationState>(ApplicationState.CHAT);
  const [isAiVisible, setIsAiVisible] = useState(false);

  const toggleLeadForm = () => {
    setAppState(prev => prev === ApplicationState.LEAD_FORM ? ApplicationState.CHAT : ApplicationState.LEAD_FORM);
  };

  return (
    <div className="min-h-screen bg-[#0e0e0e] text-[#f5f5f5] selection:bg-[#c5a059] selection:text-black font-sans">
      
      {/* Site Navigation Clone */}
      <nav className="fixed top-0 w-full z-[100] px-12 py-10 flex justify-between items-center bg-transparent pointer-events-none">
        <div className="pointer-events-auto">
          <span className="text-4xl font-serif font-black text-[#c5a059] tracking-tighter cursor-pointer">ANR.</span>
        </div>
        <div className="hidden md:flex gap-12 items-center pointer-events-auto">
          {['Keynotes', 'Advisory', 'Academy', 'Resources'].map(link => (
            <button key={link} className="text-[11px] font-black tracking-[0.3em] uppercase text-zinc-500 hover:text-[#c5a059] transition-colors">{link}</button>
          ))}
          <button 
            onClick={toggleLeadForm}
            className="px-8 py-4 bg-[#c5a059] text-black text-[10px] font-black tracking-[0.3em] uppercase hover:bg-white transition-all rounded-full shadow-2xl"
          >
            Work With Me
          </button>
        </div>
      </nav>

      {/* Hero Section - Matching Home-2 */}
      <header className="relative pt-64 pb-32 px-12 max-w-screen-2xl mx-auto flex flex-col items-center">
        <div className="max-w-4xl text-center space-y-12">
          <h1 className="text-8xl md:text-[10rem] font-serif font-bold leading-[0.8] tracking-tighter text-white">
            Lead In The <br />
            <span className="text-[#c5a059] italic">Project</span> Economy.
          </h1>
          <p className="text-2xl text-zinc-400 font-light leading-relaxed max-w-2xl mx-auto">
            World-class strategy execution begins with a single conversation. 
            Speak to my Digital Twin to unlock your next transformation.
          </p>
          <div className="pt-8">
            <button 
              onClick={() => setIsAiVisible(true)}
              className="group flex items-center gap-6 mx-auto"
            >
              <div className="w-20 h-20 rounded-full border border-[#c5a059] flex items-center justify-center group-hover:bg-[#c5a059] transition-all duration-500">
                <svg className="w-8 h-8 text-[#c5a059] group-hover:text-black" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                </svg>
              </div>
              <span className="text-sm font-black uppercase tracking-[0.5em] text-[#c5a059] group-hover:text-white transition-colors">Launch Digital Twin</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Sections */}
      <section className="px-12 pb-48 max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
          
          {/* Left Column: Keynote Themes */}
          <div className="lg:col-span-5 space-y-24">
            <div className="space-y-8">
              <h2 className="text-5xl font-serif font-bold tracking-tighter">Keynote Themes <span className="text-[#c5a059]">2026.</span></h2>
              <div className="space-y-4">
                {KEYNOTE_TOPICS.map((topic, i) => (
                  <div key={i} className="py-8 border-b border-white/5 hover:border-[#c5a059]/30 transition-colors group cursor-pointer">
                    <span className="text-[10px] font-black text-[#c5a059] mb-4 block">0{i+1}</span>
                    <h4 className="text-2xl font-serif font-bold text-white group-hover:text-[#c5a059] transition-colors mb-2">{topic.title}</h4>
                    <p className="text-zinc-500 text-sm leading-relaxed font-light">{topic.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Knowledge Bases */}
          <div className="lg:col-span-7">
            <div className="p-16 bg-[#161616] rounded-[3rem] border border-white/5 space-y-12">
              <h3 className="text-xs font-black uppercase tracking-[0.5em] text-[#c5a059]">Digital Twin Core</h3>
              <p className="text-3xl font-serif font-bold text-white leading-tight">
                My AI Digital Twin isn't just a chatbot. It is a synthesis of my global research and framework archives.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {KNOWLEDGE_SOURCES.map((source, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-black/50 rounded-2xl border border-white/5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#c5a059]" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{source}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setIsAiVisible(true)}
                className="w-full py-5 bg-white text-black font-black text-[10px] uppercase tracking-[0.4em] rounded-full hover:bg-[#c5a059] transition-all"
              >
                Enter Voice Strategy Session
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* The AI Overlay / Concierge Window */}
      {isAiVisible && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/95 animate-in fade-in duration-500">
          <button 
            onClick={() => setIsAiVisible(false)}
            className="absolute top-10 right-10 text-zinc-500 hover:text-white transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="w-full max-w-4xl">
            {appState === ApplicationState.LEAD_FORM ? (
              <LeadForm onClose={() => setAppState(ApplicationState.CHAT)} />
            ) : (
              <VoiceInterface onLeadRequest={toggleLeadForm} isOverlay />
            )}
          </div>
        </div>
      )}

      {/* Floating Concierge Bubble (The Website "Hook") */}
      {!isAiVisible && (
        <button 
          onClick={() => setIsAiVisible(true)}
          className="fixed bottom-10 right-10 z-[150] w-20 h-20 bg-[#c5a059] rounded-full shadow-2xl flex items-center justify-center group animate-bounce"
        >
          <div className="absolute inset-0 rounded-full border-2 border-[#c5a059] animate-ping opacity-25" />
          <span className="font-serif font-black text-black text-3xl">A</span>
          <div className="absolute -top-12 right-0 bg-white text-black text-[9px] font-black uppercase tracking-widest py-2 px-4 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
            Consult Digital Twin
          </div>
        </button>
      )}

      {/* Footer Branding */}
      <footer className="py-24 border-t border-white/5 text-center">
        <div className="flex justify-center gap-16 mb-12 opacity-20 grayscale">
          {['Thinkers50', 'HBR', 'Strategy Implementation', 'The Project Economy'].map(b => (
             <span key={b} className="text-xs font-black uppercase tracking-[0.4em]">{b}</span>
          ))}
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-700">© 2026 Antonio Nieto-Rodriguez</p>
      </footer>
    </div>
  );
};

export default App;

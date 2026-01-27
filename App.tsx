
import React, { useState } from 'react';
import VoiceInterface from './components/VoiceInterface';
import LeadForm from './components/LeadForm';
import ChatInterface from './components/ChatInterface';
import { KEYNOTE_TOPICS, KNOWLEDGE_SOURCES } from './constants';
import { ApplicationState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<ApplicationState>(ApplicationState.CHAT);
  const [isAiVisible, setIsAiVisible] = useState(false);
  const [interactionMode, setInteractionMode] = useState<'voice' | 'chat'>('voice');

  const toggleLeadForm = () => {
    setAppState(prev => prev === ApplicationState.LEAD_FORM ? ApplicationState.CHAT : ApplicationState.LEAD_FORM);
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-[#c5a059] selection:text-white font-sans">
      
      {/* Refined Brand Header */}
      <nav className="fixed top-0 w-full z-[100] px-8 md:px-16 py-8 flex justify-between items-center bg-white/80 backdrop-blur-md border-b border-zinc-100">
        <div>
          <span className="text-3xl font-serif font-black tracking-tighter cursor-pointer text-zinc-900">ANTONIO<span className="text-[#c5a059]">.</span></span>
        </div>
        <div className="flex gap-10 items-center">
          <button 
            onClick={toggleLeadForm}
            className="px-6 py-3 border-2 border-[#c5a059] text-[#c5a059] text-[10px] font-black tracking-[0.2em] uppercase hover:bg-[#c5a059] hover:text-white transition-all rounded-full"
          >
            Direct Engagement
          </button>
        </div>
      </nav>

      {/* Hero Content Section */}
      <header className="relative pt-48 pb-20 px-8 max-w-screen-xl mx-auto flex flex-col items-center">
        <div className="text-center space-y-8 animate-in fade-in duration-1000">
          <h1 className="text-6xl md:text-8xl font-serif font-bold leading-tight tracking-tight text-zinc-900">
            Strategic Presence<br />
            <span className="text-[#c5a059] italic">Synthesized.</span>
          </h1>
          <p className="text-xl text-zinc-500 font-light leading-relaxed max-w-2xl mx-auto">
            Experience the Transformation Age through a unique conversation with my Digital Twin. 
            Built on my proprietary framework and global research.
          </p>
          <div className="pt-8 flex gap-6 justify-center">
            <button 
              onClick={() => { setIsAiVisible(true); setInteractionMode('voice'); }}
              className="group flex items-center gap-4 bg-[#c5a059] px-8 py-4 rounded-full shadow-xl shadow-[#c5a059]/10 hover:shadow-2xl transition-all"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Voice Session</span>
            </button>
            <button 
              onClick={() => { setIsAiVisible(true); setInteractionMode('chat'); }}
              className="group flex items-center gap-4 bg-zinc-900 px-8 py-4 rounded-full shadow-xl shadow-zinc-900/10 hover:shadow-2xl transition-all"
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Message AI</span>
            </button>
          </div>
        </div>
      </header>

      {/* Single Page Sections */}
      <section className="px-8 pb-32 max-w-screen-xl mx-auto space-y-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-10">
            <h2 className="text-4xl font-serif font-bold tracking-tight">Keynote Architecture <span className="text-[#c5a059]">2026</span></h2>
            <div className="grid gap-8">
              {KEYNOTE_TOPICS.map((topic, i) => (
                <div key={i} className="group p-6 border-l border-zinc-100 hover:border-[#c5a059] transition-all bg-zinc-50/50 hover:bg-white rounded-r-2xl cursor-default">
                  <h4 className="text-xl font-serif font-bold text-zinc-900 mb-2 group-hover:text-[#c5a059] transition-colors">{topic.title}</h4>
                  <p className="text-zinc-500 text-sm leading-relaxed font-light">{topic.description}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="p-12 bg-zinc-900 rounded-[2.5rem] text-white space-y-8 shadow-2xl">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#c5a059]">Knowledge Synchronized</span>
            <p className="text-2xl font-serif leading-snug">
              "Efficiency is no longer enough. To lead in the Project Economy, you must master the Transformation Muscle."
            </p>
            <div className="space-y-3 pt-4">
              {KNOWLEDGE_SOURCES.map((source, i) => (
                <div key={i} className="flex items-center gap-4 text-zinc-400">
                  <div className="w-1 h-1 rounded-full bg-[#c5a059]" />
                  <span className="text-[9px] font-bold uppercase tracking-widest">{source}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Modals/Overlays */}
      {isAiVisible && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-white/95 animate-in fade-in duration-500">
          <button 
            onClick={() => setIsAiVisible(false)}
            className="absolute top-10 right-10 text-zinc-400 hover:text-zinc-900 transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto no-scrollbar">
            {appState === ApplicationState.LEAD_FORM ? (
              <LeadForm onClose={() => setAppState(ApplicationState.CHAT)} />
            ) : interactionMode === 'voice' ? (
              <VoiceInterface onLeadRequest={toggleLeadForm} isOverlay />
            ) : (
              <ChatInterface onLeadRequest={toggleLeadForm} />
            )}
          </div>
        </div>
      )}

      {/* Simple Footer */}
      <footer className="py-20 border-t border-zinc-100 text-center bg-zinc-50">
        <div className="max-w-screen-xl mx-auto px-8">
          <span className="text-2xl font-serif font-black tracking-tighter text-zinc-300">ANTONIO.</span>
          <div className="mt-8 text-[9px] font-black uppercase tracking-[0.4em] text-zinc-400 flex justify-center gap-10">
            <span>Strategy Implementation</span>
            <span>Thinkers50</span>
            <span>The Project Economy</span>
          </div>
          <p className="mt-12 text-[8px] font-black uppercase tracking-[0.2em] text-zinc-300">© 2026 Antonio Nieto-Rodriguez. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;

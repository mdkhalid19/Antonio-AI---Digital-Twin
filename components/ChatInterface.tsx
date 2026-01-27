
import React, { useState, useRef, useEffect } from 'react';
import { generateAntonioResponse, generateAntonioSpeech, playAudioResponse } from '../services/geminiService';
import { Message } from '../types';

interface ChatMessage extends Message {
  groundingLinks?: { title: string; uri: string }[];
}

const ChatInterface: React.FC<{ onLeadRequest: () => void }> = ({ onLeadRequest }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: "I am ready to consult on your strategy execution. What is the most critical transformation you are facing today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user' as const,
        parts: [{ text: m.content }]
      }));

      const result = await generateAntonioResponse(input, history);
      const responseText = result?.text || "I am reflecting on your request. Let's focus on the Project Canvas.";
      
      const links: { title: string; uri: string }[] = [];
      result?.groundingMetadata?.groundingChunks?.forEach((chunk: any) => {
        if (chunk.web) {
          links.push({ title: chunk.web.title, uri: chunk.web.uri });
        }
      });

      let audioData: string | undefined;
      if (isAudioEnabled) {
        audioData = await generateAntonioSpeech(responseText);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        audioData,
        groundingLinks: links.length > 0 ? links : undefined,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (isAudioEnabled && audioData) {
        playAudioResponse(audioData);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[750px] w-full max-w-4xl mx-auto bg-white rounded-[2.5rem] border border-zinc-100 overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.05)]">
      {/* Header */}
      <div className="p-8 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 rounded-full border-2 border-[#c5a059] flex items-center justify-center font-serif font-black text-zinc-900 text-xl bg-white">
            A
          </div>
          <div>
            <h2 className="font-serif font-bold text-zinc-900 text-lg tracking-tight">Antonio's Digital Twin</h2>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#c5a059]" />
              <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Strategy Engine Online</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsAudioEnabled(!isAudioEnabled)}
            className={`p-3 rounded-full transition-all ${isAudioEnabled ? 'bg-[#c5a059] text-white' : 'bg-white border border-zinc-100 text-zinc-300'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-10 space-y-10 no-scrollbar bg-white">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] space-y-4`}>
              <div className={`rounded-3xl p-8 ${
                m.role === 'user' 
                  ? 'bg-zinc-900 text-white rounded-tr-none shadow-xl shadow-zinc-900/10' 
                  : 'bg-zinc-50 text-zinc-700 rounded-tl-none border border-zinc-100'
              }`}>
                <p className="text-base leading-relaxed font-light">{m.content}</p>
                {m.audioData && (
                  <button 
                    onClick={() => playAudioResponse(m.audioData!)}
                    className="mt-6 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-[#c5a059] hover:underline"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                    Replay Professional Audio
                  </button>
                )}
                <span className={`text-[8px] font-black opacity-30 mt-4 block uppercase tracking-widest ${m.role === 'user' ? 'text-white/50' : 'text-zinc-400'}`}>
                  {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — Antonio Digital Twin
                </span>
              </div>
              
              {m.groundingLinks && (
                <div className="flex flex-wrap gap-3 animate-in fade-in duration-700">
                  <span className="text-[8px] font-black uppercase tracking-widest text-zinc-400 w-full mb-1">Citations & Context:</span>
                  {m.groundingLinks.map((link, i) => (
                    <a 
                      key={i} 
                      href={link.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-white border border-zinc-100 rounded-xl text-[9px] text-zinc-900 font-bold hover:border-[#c5a059] hover:text-[#c5a059] transition-all flex items-center gap-2 shadow-sm"
                    >
                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      {link.title.substring(0, 30)}...
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-zinc-50 rounded-2xl p-6 border border-zinc-100 flex gap-3">
              <div className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-8 bg-zinc-50 border-t border-zinc-100 flex gap-6">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Consult on your transformation strategy..."
          className="flex-1 bg-white border border-zinc-200 rounded-2xl px-8 py-5 text-zinc-900 text-sm focus:outline-none focus:border-[#c5a059] transition-all shadow-inner"
        />
        <button 
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-zinc-900 text-white p-5 rounded-2xl disabled:opacity-20 hover:bg-[#c5a059] transition-all shadow-xl shadow-zinc-900/5"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;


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
      content: "Welcome to the Transformation Age. I am Antonio's digital twin. Ask me about current trends in the Project Economy or how to bridge your strategy with today's market shifts.",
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
      const responseText = result?.text || "I'm sorry, I couldn't process that. Let's focus on your strategy.";
      
      // Extract search grounding links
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
    <div className="flex flex-col h-full max-h-[700px] w-full max-w-4xl mx-auto bg-zinc-950/80 backdrop-blur-2xl rounded-3xl border border-[#c5a059]/20 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-5 border-b border-white/5 flex justify-between items-center bg-black/40">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-[#c5a059] flex items-center justify-center font-serif font-black text-black text-xl shadow-lg shadow-[#c5a059]/10">
            A
          </div>
          <div>
            <h2 className="font-serif font-bold text-white tracking-tight">Antonio's Intelligence Twin</h2>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Search Grounding Enabled</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsAudioEnabled(!isAudioEnabled)}
            className={`p-2.5 rounded-full transition-all ${isAudioEnabled ? 'bg-[#c5a059] text-black shadow-lg shadow-[#c5a059]/20' : 'bg-white/5 text-zinc-500 hover:text-white'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
            </svg>
          </button>
          <button 
            onClick={onLeadRequest}
            className="px-5 py-2 bg-white/5 hover:bg-[#c5a059] hover:text-black text-white rounded-full text-[10px] font-black uppercase tracking-widest transition-all border border-white/5"
          >
            Inquire
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] space-y-4`}>
              <div className={`rounded-2xl p-6 ${
                m.role === 'user' 
                  ? 'bg-[#c5a059] text-black font-medium rounded-tr-none' 
                  : 'bg-white/5 text-zinc-200 rounded-tl-none border border-white/5'
              }`}>
                <p className="text-sm leading-relaxed">{m.content}</p>
                {m.audioData && (
                  <button 
                    onClick={() => playAudioResponse(m.audioData!)}
                    className="mt-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-60 hover:opacity-100 transition-opacity"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
                    </svg>
                    Replay Audio
                  </button>
                )}
                <span className="text-[9px] font-black opacity-30 mt-3 block uppercase tracking-widest">
                  {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              
              {/* Grounding Links */}
              {m.groundingLinks && (
                <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2 duration-500">
                  <span className="text-[9px] font-black uppercase tracking-widest text-zinc-600 w-full mb-1">Contextual Sources:</span>
                  {m.groundingLinks.map((link, i) => (
                    <a 
                      key={i} 
                      href={link.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-black/40 border border-[#c5a059]/20 rounded-lg text-[9px] text-[#c5a059] font-bold hover:bg-[#c5a059] hover:text-black transition-all flex items-center gap-2"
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
            <div className="bg-white/5 rounded-2xl p-5 border border-white/5 flex gap-2">
              <div className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-6 bg-black border-t border-white/5 flex gap-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Analyze a trending market shift with Antonio..."
          className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white text-sm focus:outline-none focus:border-[#c5a059]/50 transition-all placeholder:text-zinc-600"
        />
        <button 
          type="submit"
          disabled={!input.trim() || isLoading}
          className="bg-[#c5a059] text-black p-4 rounded-2xl disabled:opacity-20 hover:bg-white transition-all shadow-xl shadow-[#c5a059]/5"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;

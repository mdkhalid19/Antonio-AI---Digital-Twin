
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../services/geminiService';
import { SYSTEM_INSTRUCTION } from '../constants';

interface VoiceInterfaceProps {
  onLeadRequest: () => void;
  isOverlay?: boolean;
}

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onLeadRequest, isOverlay }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcription, setTranscription] = useState<string>("");
  const [aiTranscription, setAiTranscription] = useState<string>("");
  const [status, setStatus] = useState<'idle' | 'listening' | 'speaking' | 'thinking'>('idle');
  const [isSearching, setIsSearching] = useState(false);
  
  const audioContextInRef = useRef<AudioContext | null>(null);
  const audioContextOutRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopAllAudio = useCallback(() => {
    sourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const connect = async () => {
    if (isActive) return;
    setIsConnecting(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      audioContextInRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextOutRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{ googleSearch: {} }],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } },
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            setStatus('listening');
            const source = audioContextInRef.current!.createMediaStreamSource(streamRef.current!);
            const scriptProcessor = audioContextInRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromiseRef.current?.then((session) => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextInRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => prev + " " + message.serverContent?.inputTranscription?.text);
              setStatus('thinking');
            }
            if (message.serverContent?.outputTranscription) {
              setAiTranscription(prev => prev + " " + message.serverContent?.outputTranscription?.text);
              if (message.serverContent.outputTranscription.text.length > 50) setIsSearching(true);
            }
            if (message.serverContent?.turnComplete) {
              setTranscription("");
              setAiTranscription("");
              setIsSearching(false);
            }
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextOutRef.current) {
              setStatus('speaking');
              const ctx = audioContextOutRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setStatus('listening');
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
            if (message.serverContent?.interrupted) {
              stopAllAudio();
              setStatus('listening');
            }
          },
          onclose: () => disconnect(),
          onerror: () => disconnect()
        }
      });
    } catch (err) {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    setIsActive(false);
    stopAllAudio();
    streamRef.current?.getTracks().forEach(track => track.stop());
    audioContextInRef.current?.close();
    audioContextOutRef.current?.close();
    sessionPromiseRef.current = null;
    setStatus('idle');
  };

  return (
    <div className={`relative flex flex-col items-center justify-center w-full max-w-4xl mx-auto bg-white rounded-[3rem] border border-zinc-100 overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.05)] transition-all duration-1000 ${isOverlay ? 'h-[720px]' : 'min-h-[600px]'}`}>
      
      {/* Dynamic Status Header */}
      <div className="absolute top-10 flex items-center gap-4 px-6 py-2 bg-zinc-50 rounded-full border border-zinc-100">
        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-[#c5a059] shadow-[0_0_8px_#c5a059]' : 'bg-zinc-200'}`} />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400">
          {isSearching ? 'Deep Scanning Trends...' : 'AI Strategic Presence'}
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-14 text-center p-12 w-full">
        <div className="relative group">
          {/* Subtle Presence Aura */}
          <div className={`absolute -inset-10 rounded-full bg-[#c5a059]/5 blur-3xl transition-all duration-1000 ${
            status === 'speaking' ? 'opacity-100 scale-125' : 'opacity-0 scale-100'
          }`} />
          
          <div className={`w-64 h-64 rounded-full flex items-center justify-center transition-all duration-1000 transform ${
            isActive ? 'scale-105' : 'scale-100'
          }`}>
            {/* Thinking / Processing Ring */}
            <div className={`absolute inset-0 rounded-full border-2 transition-all duration-1000 ${
              status === 'speaking' ? 'border-[#c5a059]/40 scale-110 animate-pulse' : 'opacity-0'
            }`} />
            <div className={`absolute inset-0 rounded-full border transition-all duration-700 ${
              status === 'thinking' ? 'border-[#c5a059] rotate-180 animate-spin border-dashed' : 
              status === 'listening' ? 'border-zinc-200 animate-pulse' : 'border-zinc-100'
            }`} />
            
            {/* The Brand Monogram Core */}
            <div className={`w-48 h-48 rounded-full bg-white border-2 flex items-center justify-center overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] transition-all duration-700 z-10 ${
              status === 'speaking' ? 'border-[#c5a059]' : 'border-zinc-100'
            }`}>
               <span className={`text-8xl font-serif font-black transition-all duration-700 ${
                 status === 'speaking' ? 'text-[#c5a059] scale-110' : 'text-zinc-200'
               }`}>A</span>
            </div>
          </div>

          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-8 py-3 bg-white rounded-full border border-zinc-100 shadow-[0_10px_40px_rgba(0,0,0,0.05)] whitespace-nowrap">
             <span className="text-[11px] font-black uppercase tracking-[0.5em] text-zinc-400">
               {isConnecting ? 'Establishing Link' : 
                status === 'thinking' ? 'Synthesizing...' :
                status === 'speaking' ? 'Antonio Nieto-Rodriguez' : 
                isActive ? 'Live Consultation' : 'Voice Link Ready'}
             </span>
          </div>
        </div>

        <div className="space-y-6 max-w-lg transition-all duration-500">
          <h2 className="text-5xl font-serif font-bold text-zinc-900 tracking-tight leading-tight">
            Consult the <span className="text-[#c5a059] italic text-6xl">Twin.</span>
          </h2>
          <p className="text-zinc-400 text-[10px] leading-relaxed italic font-black tracking-[0.5em] px-8 uppercase opacity-60">
            Advanced Strategy Synthesis Interface
          </p>
        </div>

        <div className="h-28 w-full flex flex-col items-center justify-center px-12">
          {transcription && (
            <p className="text-zinc-500 text-xl font-light italic animate-in fade-in max-w-xl leading-relaxed">
              &ldquo; {transcription} &rdquo;
            </p>
          )}
          {aiTranscription && (
            <div className="flex flex-col items-center gap-4 animate-in zoom-in duration-500">
              <div className="flex gap-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-2 h-2 bg-[#c5a059] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.6em]">
                Antonio is thinking...
              </p>
            </div>
          )}
        </div>

        <div className="flex gap-10 items-center pt-8">
          {!isActive ? (
            <button
              onClick={connect}
              disabled={isConnecting}
              className="px-20 py-6 bg-[#c5a059] text-white font-black text-xs uppercase tracking-[0.5em] rounded-full hover:bg-zinc-900 hover:scale-105 active:scale-95 transition-all duration-500 shadow-xl shadow-[#c5a059]/10"
            >
              {isConnecting ? 'Linking...' : 'Begin Voice Session'}
            </button>
          ) : (
            <button
              onClick={disconnect}
              className="px-14 py-4 bg-zinc-50 text-zinc-400 font-black text-xs uppercase tracking-[0.5em] rounded-full border border-zinc-100 hover:text-red-500 hover:bg-zinc-100 transition-all duration-500"
            >
              End Session
            </button>
          )}
        </div>
      </div>
      
      {isActive && (
        <div className="absolute bottom-12 flex items-center gap-4 opacity-30 hover:opacity-100 transition-opacity duration-1000 cursor-default">
           <div className="w-12 h-[1px] bg-zinc-200" />
           <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400">Knowledge Loop Active</span>
           <div className="w-12 h-[1px] bg-zinc-200" />
        </div>
      )}
    </div>
  );
};

export default VoiceInterface;

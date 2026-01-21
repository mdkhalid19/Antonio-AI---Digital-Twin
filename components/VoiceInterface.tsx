
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../services/geminiService';
import { SYSTEM_INSTRUCTION, KNOWLEDGE_SOURCES } from '../constants';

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
    <div className={`relative flex flex-col items-center justify-center w-full max-w-4xl mx-auto bg-[#0e0e0e]/90 backdrop-blur-3xl rounded-[3rem] border border-[#c5a059]/20 overflow-hidden shadow-[0_0_100px_rgba(197,160,89,0.05)] transition-all duration-1000 ${isOverlay ? 'h-[680px]' : 'min-h-[580px]'}`}>
      
      {/* Dynamic Status Header */}
      <div className="absolute top-8 flex items-center gap-4 px-6 py-2 bg-white/5 rounded-full border border-white/5 animate-in slide-in-from-top duration-700">
        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-[#c5a059] shadow-[0_0_10px_#c5a059]' : 'bg-zinc-800'}`} />
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-400">
          {isSearching ? 'Deep Scanning Trends...' : 'Strategic Advisor Active'}
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-12 text-center p-10 w-full">
        {/* The Core Visualization */}
        <div className="relative group">
          {/* Breathing Aura Layers */}
          <div className={`absolute -inset-10 rounded-full bg-[#c5a059]/5 blur-3xl transition-all duration-1000 ${
            status === 'speaking' ? 'opacity-100 scale-125' : 'opacity-0 scale-100'
          }`} />
          
          <div className={`w-60 h-60 rounded-full flex items-center justify-center transition-all duration-1000 transform ${
            isActive ? 'scale-105' : 'scale-100'
          }`}>
            {/* Thinking / Processing Ring */}
            <div className={`absolute inset-0 rounded-full border-2 transition-all duration-1000 ${
              status === 'speaking' ? 'border-[#c5a059]/40 scale-110 animate-pulse' : 'opacity-0'
            }`} />
            <div className={`absolute inset-0 rounded-full border transition-all duration-700 ${
              status === 'thinking' ? 'border-[#c5a059] rotate-180 animate-spin border-dashed' : 
              status === 'listening' ? 'border-white/10 animate-pulse' : 'border-white/5'
            }`} />
            
            {/* The Monogram Core */}
            <div className={`w-44 h-44 rounded-full bg-[#0e0e0e] border-2 flex items-center justify-center overflow-hidden shadow-2xl transition-all duration-700 z-10 ${
              status === 'speaking' ? 'border-[#c5a059] shadow-[#c5a059]/20' : 'border-white/10'
            }`}>
               <span className={`text-8xl font-serif font-black transition-all duration-700 ${
                 status === 'speaking' ? 'text-[#c5a059] scale-110' : 'text-zinc-800'
               }`}>A</span>
            </div>
          </div>

          {/* Status Badge */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-6 py-2 bg-black rounded-full border border-[#c5a059]/40 shadow-[0_10px_30px_rgba(0,0,0,0.5)] whitespace-nowrap">
             <span className="text-[11px] font-black uppercase tracking-[0.5em] text-[#c5a059]">
               {isConnecting ? 'Synchronizing Intelligence' : 
                status === 'thinking' ? 'Synthesizing Wisdom' :
                status === 'speaking' ? 'Antonio is Speaking' : 
                isActive ? 'Presence Detected' : 'Offline'}
             </span>
          </div>
        </div>

        {/* Messaging Area */}
        <div className="space-y-6 max-w-lg transition-all duration-500">
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
            Antonio's <span className="text-[#c5a059] italic">Digital Presence</span>
          </h2>
          <p className="text-zinc-500 text-xs leading-relaxed italic font-light tracking-widest px-8 opacity-80 uppercase">
            A profound exploration of the Transformation Age and the future of strategy execution.
          </p>
        </div>

        {/* Real-time Transcription Display */}
        <div className="h-24 w-full flex flex-col items-center justify-center px-12">
          {transcription && (
            <p className="text-zinc-400 text-lg font-light italic animate-in fade-in max-w-xl leading-relaxed">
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
              <p className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.6em] animate-pulse">
                Accessing Global Strategic Archives
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex gap-10 items-center pt-6">
          {!isActive ? (
            <button
              onClick={connect}
              disabled={isConnecting}
              className="px-16 py-6 bg-[#c5a059] text-black font-black text-xs uppercase tracking-[0.5em] rounded-full hover:bg-white hover:scale-105 active:scale-95 transition-all duration-500 shadow-[0_20px_50px_rgba(197,160,89,0.2)] disabled:opacity-50"
            >
              {isConnecting ? 'Linking Intelligence...' : 'Initiate Session'}
            </button>
          ) : (
            <button
              onClick={disconnect}
              className="px-12 py-4 bg-white/5 text-zinc-500 font-black text-xs uppercase tracking-[0.5em] rounded-full border border-white/5 hover:text-white hover:bg-white/10 transition-all duration-500"
            >
              End Consultation
            </button>
          )}
        </div>
      </div>
      
      {/* Decorative Search Grounding Footer */}
      {isActive && (
        <div className="absolute bottom-10 flex items-center gap-4 opacity-30 hover:opacity-100 transition-opacity duration-1000 cursor-default">
           <div className="w-10 h-px bg-gradient-to-r from-transparent to-[#c5a059]" />
           <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#c5a059]">Dynamic Insight Loop: Active</span>
           <div className="w-10 h-px bg-gradient-to-l from-transparent to-[#c5a059]" />
        </div>
      )}
    </div>
  );
};

export default VoiceInterface;

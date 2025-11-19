import React, { useEffect, useRef } from 'react';
import { Terminal, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { ProcessingStep } from '../types';

interface ProcessingStatusProps {
  steps: ProcessingStep[];
}

export const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ steps }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [steps]);

  const activeStep = steps.find(s => s.status === 'processing');

  return (
    <div className="w-full max-w-2xl mx-auto mt-10">
      
      {/* Custom Alligator Animation */}
      <div className="relative w-full h-40 mb-6 flex items-center justify-center overflow-hidden">
        <style>{`
           @keyframes jawUpper {
             0%, 100% { transform: rotate(0deg); }
             40% { transform: rotate(-25deg); }
             60% { transform: rotate(5deg); }
           }
           @keyframes jawLower {
             0%, 100% { transform: rotate(0deg); }
             40% { transform: rotate(25deg); }
             60% { transform: rotate(-5deg); }
           }
           @keyframes paperFeed {
             0% { transform: translateX(-60px) scale(1); opacity: 0; }
             10% { transform: translateX(-60px) scale(1); opacity: 1; }
             40% { transform: translateX(10px) scale(1); opacity: 1; }
             50% { transform: translateX(10px) scale(0.5); opacity: 0; }
             100% { transform: translateX(10px) scale(0); opacity: 0; }
           }
           @keyframes debris {
              0% { transform: translate(0,0) scale(0); opacity: 0; }
              55% { opacity: 1; transform: translate(0,0) scale(1); }
              100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
           }
           .eye-blink {
             animation: blink 4s infinite;
           }
           @keyframes blink {
             0%, 96%, 100% { transform: scaleY(1); }
             98% { transform: scaleY(0.1); }
           }
        `}</style>

        <div className="relative w-64 h-32">
           {/* Paper feeding in */}
           <div 
             className="absolute top-[40px] left-[20px] w-12 h-16 bg-white border border-slate-200 shadow-sm rounded-[2px] z-0 flex flex-col gap-1.5 p-1.5"
             style={{ animation: 'paperFeed 1.2s infinite linear' }}
           >
              <div className="w-full h-1 bg-slate-200 rounded-full"></div>
              <div className="w-3/4 h-1 bg-slate-200 rounded-full"></div>
              <div className="w-full h-1 bg-slate-200 rounded-full"></div>
              <div className="w-full h-1 bg-slate-200 rounded-full"></div>
              <div className="mt-auto w-1/2 h-1 bg-red-100 rounded-full"></div>
           </div>

           {/* Alligator Head Group */}
           <div className="absolute right-[40px] top-1/2 -translate-y-1/2 w-32 h-32 z-10">
              
              {/* Upper Jaw */}
              <div 
                className="absolute top-[36px] right-0 w-24 h-10 bg-gator-500 rounded-r-3xl rounded-tl-3xl origin-[100%_100%] border-b-2 border-gator-700 z-20"
                style={{ animation: 'jawUpper 1.2s infinite ease-in-out' }}
              >
                 {/* Eye */}
                 <div className="absolute -top-3 right-8 w-6 h-6 bg-white rounded-full border-2 border-gator-800 z-30 flex items-center justify-center overflow-hidden">
                    <div className="w-2.5 h-2.5 bg-black rounded-full translate-x-0.5 translate-y-0.5 eye-blink"></div>
                 </div>
                 {/* Nostril */}
                 <div className="absolute top-3 left-4 w-2 h-1.5 bg-gator-800/40 rounded-full"></div>
                 
                 {/* Teeth */}
                 <div className="absolute bottom-[-6px] left-4 flex gap-1.5">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[8px] border-t-white"></div>
                    ))}
                 </div>
              </div>

              {/* Lower Jaw */}
              <div 
                className="absolute top-[74px] right-0 w-20 h-8 bg-gator-400 rounded-r-3xl rounded-bl-3xl origin-[100%_0%] z-10 ml-4"
                style={{ animation: 'jawLower 1.2s infinite ease-in-out' }}
              >
                 {/* Teeth */}
                 <div className="absolute top-[-5px] left-4 flex gap-1.5">
                    {[1,2].map(i => (
                      <div key={i} className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-white"></div>
                    ))}
                 </div>
              </div>
           </div>

           {/* Debris particles */}
           <div className="absolute top-1/2 left-[100px] pointer-events-none">
              <div className="absolute w-1.5 h-1.5 bg-white rounded-sm" style={{ '--dx': '-20px', '--dy': '-30px', animation: 'debris 1.2s infinite 0.5s' } as any}></div>
              <div className="absolute w-1 h-1 bg-gator-200 rounded-full" style={{ '--dx': '-25px', '--dy': '10px', animation: 'debris 1.2s infinite 0.5s' } as any}></div>
              <div className="absolute w-1.5 h-1.5 bg-red-400 rounded-sm" style={{ '--dx': '-15px', '--dy': '25px', animation: 'debris 1.2s infinite 0.5s' } as any}></div>
           </div>
        </div>
      </div>

      {/* Status Text */}
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gator-800 animate-pulse">
          {activeStep ? activeStep.message : "Alligator is thinking..."}
        </h3>
        <p className="text-slate-500 text-sm">This keeps the alligator fed and happy.</p>
      </div>

      {/* Terminal */}
      <div className="bg-slate-900 rounded-t-xl p-3 flex items-center gap-2 border-b border-slate-800">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <div className="ml-4 flex items-center gap-2 text-slate-400 text-xs font-mono">
          <Terminal size={12} />
          <span>alligator_process.exe</span>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="bg-slate-950 text-slate-200 p-6 font-mono text-sm h-64 overflow-y-auto scrollbar-hide rounded-b-xl shadow-2xl border border-slate-800 border-t-0"
      >
        {steps.map((step) => (
          <div key={step.id} className="mb-3 flex items-start gap-3 animate-[fadeIn_0.3s_ease-out_forwards]">
            <div className="mt-0.5 shrink-0">
              {step.status === 'processing' && <Loader2 size={14} className="animate-spin text-gator-400" />}
              {step.status === 'completed' && <CheckCircle2 size={14} className="text-gator-500" />}
              {step.status === 'error' && <XCircle size={14} className="text-red-500" />}
              {step.status === 'pending' && <div className="w-3.5 h-3.5 rounded-full border border-slate-700" />}
            </div>
            <div className={step.status === 'error' ? 'text-red-400' : step.status === 'completed' ? 'text-slate-300' : 'text-slate-100'}>
              {step.message}
            </div>
          </div>
        ))}
        
        {activeStep && (
          <div className="mt-4 flex items-center gap-2 text-gator-500 animate-pulse">
            <span className="text-lg leading-none">›</span>
            <span className="w-2 h-4 bg-gator-500 block"></span>
          </div>
        )}
      </div>
    </div>
  );
};
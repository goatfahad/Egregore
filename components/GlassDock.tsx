import React from 'react';
import { SimulationParams } from '../types';
import { Activity, Zap, Settings } from 'lucide-react';

interface GlassDockProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
  stats: { variance: number };
  onOpenSettings: () => void;
}

export const GlassDock: React.FC<GlassDockProps> = ({ params, setParams, stats, onOpenSettings }) => {
  
  const handleSliderChange = (key: keyof SimulationParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const toggleMode = () => {
    setParams(prev => ({ ...prev, algorithmMode: !prev.algorithmMode }));
  };

  // Determine State
  let statusText = "TRANSITIONING";
  let statusColor = "text-amber-400";
  let glowColor = "shadow-amber-500/50";

  if (stats.variance < 0.02) {
    statusText = "STATE: CONSENSUS REACHED";
    statusColor = "text-emerald-400";
    glowColor = "shadow-emerald-500/50";
  } else if (stats.variance > 0.06) {
    statusText = "STATE: SOCIETY POLARIZED";
    statusColor = "text-rose-500";
    glowColor = "shadow-rose-500/50";
  }

  return (
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-5 w-full max-w-2xl px-4 pointer-events-none">
      
      {/* Status Indicator */}
      <div className={`
        pointer-events-auto
        px-4 py-1.5 rounded-full 
        bg-black/40 backdrop-blur-md border border-white/10
        ${statusColor} text-[10px] font-mono tracking-[0.2em] uppercase
        shadow-[0_0_20px_rgba(0,0,0,0.5)]
        transition-colors duration-500
      `}>
        <div className={`inline-block w-1.5 h-1.5 rounded-full mr-2 ${statusColor.replace('text', 'bg')} ${glowColor} shadow-[0_0_8px]`} />
        {statusText}
      </div>

      {/* The Glass Container */}
      <div className="
        pointer-events-auto
        relative flex items-center gap-6 px-8 py-6
        bg-white/10 backdrop-blur-[40px]
        border border-white/20
        shadow-[0_4px_30px_rgba(0,0,0,0.1)]
        rounded-full
        text-white
        overflow-visible
      ">
        
        {/* Shine reflection effect */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-t-full" />

        {/* Control Group 1: Open Mindedness */}
        <div className="flex flex-col gap-3 w-32">
          <div className="flex justify-between text-[10px] uppercase tracking-widest font-light opacity-80">
            <span>Open Mind</span>
            <span>{(params.openMindedness * 100).toFixed(0)}%</span>
          </div>
          <CustomSlider 
            value={params.openMindedness} 
            max={0.5}
            onChange={(v) => handleSliderChange('openMindedness', v)} 
          />
        </div>

        {/* Separator */}
        <div className="w-px h-10 bg-white/10" />

        {/* Control Group 2: Toggle Switch */}
        <button 
          onClick={toggleMode}
          className="relative flex items-center bg-black/20 rounded-full p-1 w-24 h-10 shadow-inner transition-all hover:bg-black/30 group flex-shrink-0"
        >
          <div 
            className={`absolute top-1 bottom-1 w-[42%] bg-white/20 rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.1)] backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              params.algorithmMode ? 'translate-x-[115%]' : 'translate-x-0'
            }`}
          />
          <div className="flex-1 flex justify-center items-center z-10">
            <Activity size={14} className={`transition-all duration-300 ${!params.algorithmMode ? 'text-white drop-shadow-glow' : 'text-white/40'}`} />
          </div>
          <div className="flex-1 flex justify-center items-center z-10">
            <Zap size={14} className={`transition-all duration-300 ${params.algorithmMode ? 'text-white drop-shadow-glow' : 'text-white/40'}`} />
          </div>
        </button>

        {/* Separator */}
        <div className="w-px h-10 bg-white/10" />

        {/* Control Group 3: Disinformation Noise */}
        <div className="flex flex-col gap-3 w-32">
          <div className="flex justify-between text-[10px] uppercase tracking-widest font-light opacity-80">
            <span>Disinfo</span>
            <span>{(params.radicalization * 100).toFixed(0)}%</span>
          </div>
          <CustomSlider 
            value={params.radicalization} 
            max={1.0}
            onChange={(v) => handleSliderChange('radicalization', v)} 
          />
        </div>

        {/* Separator */}
        <div className="w-px h-10 bg-white/10" />

        {/* Settings Button */}
        <button 
          onClick={onOpenSettings}
          className="p-2 rounded-full hover:bg-white/10 transition-colors text-white/70 hover:text-white"
        >
          <Settings size={18} />
        </button>

      </div>
    </div>
  );
};

// Custom Aesthetic Slider
const CustomSlider = ({ value, max, onChange }: { value: number, max: number, onChange: (v: number) => void }) => {
  const percentage = (value / max) * 100;
  
  return (
    <div className="relative w-full h-1.5 group cursor-pointer touch-none select-none my-1">
      {/* Track Background */}
      <div className="absolute inset-0 rounded-full bg-black/20" />
      
      {/* Active Track */}
      <div 
        className="absolute left-0 top-0 bottom-0 rounded-full bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
        style={{ width: `${percentage}%` }}
      />

      {/* Thumb (Invisible but interactable) */}
      <input 
        type="range" 
        min={0} 
        max={max} 
        step={0.01} 
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
    </div>
  );
};

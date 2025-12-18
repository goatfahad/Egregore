import React, { useState, useEffect } from 'react';
import { SimulationParams } from '../types';
import { Activity, Zap, Settings, RotateCcw, Sparkles } from 'lucide-react';

interface GlassDockProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
  stats: { variance: number };
  onOpenSettings: () => void;
  onReset: () => void;
  onInject: () => void;
}

export const GlassDock: React.FC<GlassDockProps> = ({ 
  params, setParams, stats, onOpenSettings, onReset, onInject 
}) => {
  
  const handleSliderChange = (key: keyof SimulationParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const toggleMode = () => {
    setParams(prev => ({ ...prev, algorithmMode: !prev.algorithmMode }));
  };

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
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-5 w-full max-w-3xl px-4 pointer-events-none">
      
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
        relative flex items-center gap-6 px-10 py-6
        bg-white/10 backdrop-blur-[50px]
        border border-white/30
        shadow-[0_8px_40px_rgba(0,0,0,0.2)]
        rounded-full
        text-white
        overflow-visible
        transition-all duration-500 hover:border-white/40 hover:shadow-[0_8px_50px_rgba(255,255,255,0.1)]
      ">
        
        {/* Shine reflection effect */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none rounded-t-full opacity-50" />

        {/* Reset Button */}
        <TooltipButton icon={RotateCcw} onClick={onReset} label="Reset Society" />

        {/* Separator */}
        <div className="w-px h-10 bg-white/10" />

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

        {/* Toggle Switch */}
        <button 
          onClick={toggleMode}
          className="relative flex items-center bg-black/20 rounded-full p-1 w-24 h-10 shadow-inner transition-all hover:bg-black/30 group flex-shrink-0 hover:scale-105 active:scale-95"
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

        {/* Disinformation Noise */}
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

        {/* Inject Button */}
        <TooltipButton icon={Sparkles} onClick={onInject} label="Unstagnate" />

        {/* Settings Button */}
        <button 
          onClick={onOpenSettings}
          className="p-3 rounded-full hover:bg-white/10 transition-colors text-white/70 hover:text-white hover:scale-110 active:scale-95"
        >
          <Settings size={18} />
        </button>

      </div>
    </div>
  );
};

// Button with Delayed Tooltip
const TooltipButton = ({ icon: Icon, onClick, label }: { icon: any, onClick: () => void, label: string }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    const timeout = setTimeout(() => {
      setShowTooltip(true);
    }, 700);
    setHoverTimeout(timeout);
  };

  const handleMouseLeave = () => {
    if (hoverTimeout) clearTimeout(hoverTimeout);
    setShowTooltip(false);
  };

  return (
    <div className="relative">
      <button 
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="p-3 rounded-full hover:bg-white/10 transition-all duration-300 text-white/70 hover:text-white hover:scale-110 active:scale-95 active:rotate-12"
      >
        <Icon size={18} />
      </button>
      
      {/* Tooltip */}
      <div className={`
        absolute bottom-full left-1/2 -translate-x-1/2 mb-3
        px-3 py-1.5 rounded-lg
        bg-white/10 backdrop-blur-xl border border-white/10
        text-[9px] uppercase tracking-widest text-white whitespace-nowrap
        shadow-lg
        transition-all duration-300 transform origin-bottom
        pointer-events-none
        ${showTooltip ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-2'}
      `}>
        {label}
        {/* Little arrow */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-white/10" />
      </div>
    </div>
  );
}

const CustomSlider = ({ value, max, onChange }: { value: number, max: number, onChange: (v: number) => void }) => {
  const percentage = (value / max) * 100;
  
  return (
    <div className="relative w-full h-1.5 group cursor-pointer touch-none select-none my-1">
      <div className="absolute inset-0 rounded-full bg-black/20" />
      <div 
        className="absolute left-0 top-0 bottom-0 rounded-full bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all duration-100 group-hover:bg-white" 
        style={{ width: `${percentage}%` }}
      />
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
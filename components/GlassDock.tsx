import React, { useState } from 'react';
import { SimulationParams, HEGSELMANN_POINT } from '../types';
import { Activity, Zap, Settings, RotateCcw, Sparkles, Waves, Info, Library } from 'lucide-react';

interface GlassDockProps {
  params: SimulationParams;
  setParams: React.Dispatch<React.SetStateAction<SimulationParams>>;
  stats: { variance: number };
  onOpenSettings: () => void;
  onReset: () => void;
  onInject: () => void;
  onShock: () => void;
  onShowMath: (topic: 'epsilon' | 'disinfo') => void;
  onOpenPresets: () => void;
}

export const GlassDock: React.FC<GlassDockProps> = ({ 
  params, setParams, stats, onOpenSettings, onReset, onInject, onShock, onShowMath, onOpenPresets
}) => {
  
  const handleSliderChange = (key: keyof SimulationParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const toggleRigidity = () => {
    setParams(prev => ({ ...prev, algorithmMode: !prev.algorithmMode }));
  };

  let statusText = "TRANSITIONING";
  let statusColor = "text-amber-400";
  let glowColor = "shadow-amber-500/50";

  if (stats.variance < 0.02) {
    statusText = "STATE: GLOBAL CONSENSUS";
    statusColor = "text-emerald-400";
    glowColor = "shadow-emerald-500/50";
  } else if (stats.variance > 0.06) {
    statusText = "STATE: SOCIETY FRACTURED";
    statusColor = "text-rose-500";
    glowColor = "shadow-rose-500/50";
  }

  return (
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-5 w-full max-w-5xl px-4 pointer-events-none">
      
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
        
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none rounded-t-full opacity-50" />

        <TooltipButton icon={RotateCcw} onClick={onReset} label="Respawn Society" />
        
        <div className="w-px h-10 bg-white/10" />

        <TooltipButton icon={Library} onClick={onOpenPresets} label="Society Presets" />

        <div className="w-px h-10 bg-white/10" />

        {/* Confidence Interval (Open Mindedness) */}
        <div className="flex flex-col gap-3 w-44 relative">
          <button 
            onClick={() => onShowMath('epsilon')}
            className="flex justify-between items-center text-[10px] uppercase tracking-widest font-light opacity-80 group hover:opacity-100 transition-opacity"
          >
            <span className="flex items-center gap-1">Open-Mindedness <Info size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" /></span>
            <span>{(params.openMindedness * 100).toFixed(0)}%</span>
          </button>
          <CustomSlider 
            value={params.openMindedness} 
            max={1.0}
            onChange={(v) => handleSliderChange('openMindedness', v)} 
          />
          {/* HegselMANN Point Marker */}
          <div 
            className="absolute -bottom-4 left-[20%] text-[8px] text-cyan-400 font-mono opacity-60 flex flex-col items-center"
            style={{ left: `${HEGSELMANN_POINT * 100}%` }}
          >
            <div className="w-px h-2 bg-cyan-400 mb-0.5" />
            HEGSELMANN
          </div>
        </div>

        <div className="w-px h-10 bg-white/10" />

        <TooltipButton 
          icon={Waves} 
          onClick={toggleRigidity} 
          active={params.algorithmMode}
          label={params.algorithmMode ? "Echo Chambers (Local)" : "Globalized World"} 
        />

        <TooltipButton icon={Zap} onClick={onShock} label="External Shock" />

        <div className="w-px h-10 bg-white/10" />

        {/* Disinformation Slider */}
        <div className="flex flex-col gap-3 w-44">
          <button 
            onClick={() => onShowMath('disinfo')}
            className="flex justify-between items-center text-[10px] uppercase tracking-widest font-light opacity-80 group hover:opacity-100 transition-opacity"
          >
            <span className="flex items-center gap-1">Disinformation <Info size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" /></span>
            <span>{Math.floor(params.radicalization * 100)}</span>
          </button>
          <CustomSlider 
            value={params.radicalization} 
            max={1.0}
            onChange={(v) => handleSliderChange('radicalization', v)} 
            variant="red"
          />
        </div>

        <div className="w-px h-10 bg-white/10" />

        <TooltipButton icon={Sparkles} onClick={onInject} label="Add Perspectives" />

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

const TooltipButton = ({ icon: Icon, onClick, label, active = false }: { icon: any, onClick: () => void, label: string, active?: boolean }) => {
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
        className={`p-3 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 active:rotate-12 ${
          active ? 'bg-white/20 text-white shadow-[0_0_15px_rgba(255,255,255,0.4)]' : 'text-white/70 hover:text-white hover:bg-white/10'
        }`}
      >
        <Icon size={18} />
      </button>
      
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
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-white/10" />
      </div>
    </div>
  );
}

const CustomSlider = ({ value, max, onChange, variant = "white" }: { value: number, max: number, onChange: (v: number) => void, variant?: "white" | "red" }) => {
  const percentage = (value / max) * 100;
  const colorClass = variant === "red" ? "bg-red-500/80 shadow-[0_0_10px_rgba(239,68,68,0.5)]" : "bg-white/80 shadow-[0_0_10px_rgba(255,255,255,0.5)]";
  
  return (
    <div className="relative w-full h-1.5 group cursor-pointer touch-none select-none my-1">
      <div className="absolute inset-0 rounded-full bg-black/20" />
      <div 
        className={`absolute left-0 top-0 bottom-0 rounded-full transition-all duration-100 ${colorClass}`} 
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

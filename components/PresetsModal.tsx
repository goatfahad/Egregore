import React from 'react';
import { SOCIAL_PRESETS, Preset, SimulationParams } from '../types';
import { X, Globe, Ghost, Split, Anchor, Activity, Check } from 'lucide-react';

const IconMap: Record<string, any> = { Globe, Ghost, Split, Anchor, Activity };

interface PresetsModalProps {
  currentParams: SimulationParams;
  onSelect: (preset: Preset) => void;
  onClose: () => void;
}

export const PresetsModal: React.FC<PresetsModalProps> = ({ currentParams, onSelect, onClose }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500" onClick={onClose} />
      
      <div className="relative w-full max-w-2xl bg-white/5 border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10 pointer-events-none" />
        
        <div className="p-8 border-b border-white/10 flex justify-between items-center relative z-10">
          <div>
            <h2 className="text-2xl font-light tracking-tighter text-white">Social Archetypes</h2>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mt-1">Preset configurations for the Hegselmann-Krause model</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-full transition-colors">
            <X size={20} className="text-white/40" />
          </button>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10 max-h-[60vh] overflow-y-auto">
          {SOCIAL_PRESETS.map((preset) => {
            const Icon = IconMap[preset.icon];
            const isActive = preset.params.openMindedness === currentParams.openMindedness && 
                           preset.params.radicalization === currentParams.radicalization;

            return (
              <button
                key={preset.id}
                onClick={() => { onSelect(preset); onClose(); }}
                className={`
                  text-left p-6 rounded-3xl border transition-all duration-500 group
                  ${isActive 
                    ? 'bg-white/10 border-white/40 shadow-xl' 
                    : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/[0.08]'}
                `}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-2xl ${isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-white/5 text-white/60'} group-hover:scale-110 transition-transform`}>
                    <Icon size={24} />
                  </div>
                  {isActive && <div className="p-1 bg-emerald-500 rounded-full text-black"><Check size={12} strokeWidth={3} /></div>}
                </div>
                <h3 className="text-sm font-medium text-white mb-2">{preset.name}</h3>
                <p className="text-[11px] text-white/40 leading-relaxed font-light">{preset.description}</p>
              </button>
            );
          })}
        </div>

        <div className="p-6 bg-black/40 text-center relative z-10">
          <p className="text-[9px] uppercase tracking-[0.4em] text-white/30">Select an archetype to reconfigure society</p>
        </div>
      </div>
    </div>
  );
};

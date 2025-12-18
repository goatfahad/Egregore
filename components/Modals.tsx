import React from 'react';
import { SimulationParams } from '../types';
import { X, ExternalLink } from 'lucide-react';

interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}

const GlassModal: React.FC<ModalProps> = ({ onClose, children, title }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
    <div className="
      relative w-full max-w-md 
      bg-[#0a0a0a]/80 backdrop-blur-xl 
      border border-white/10 
      shadow-[0_0_50px_rgba(0,0,0,0.5)] 
      rounded-3xl 
      p-8
      text-white
      overflow-hidden
    ">
      {/* Noise Texture inside modal */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-light tracking-widest uppercase text-white/90">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={20} className="text-white/70" />
          </button>
        </div>
        {children}
      </div>
    </div>
  </div>
);

export const SettingsModal: React.FC<{
  params: SimulationParams;
  setParams: (p: SimulationParams) => void;
  onClose: () => void;
  onRestart: () => void;
}> = ({ params, setParams, onClose, onRestart }) => {
  return (
    <GlassModal title="Heterogeneity" onClose={onClose}>
      <div className="space-y-8">
        
        {/* Zealot Control */}
        <div className="space-y-3">
          <div className="flex justify-between text-xs uppercase tracking-wider text-white/60">
            <span>Zealot Factor (Stubbornness)</span>
            <span>{(params.zealotRatio * 100).toFixed(0)}%</span>
          </div>
          <input 
            type="range" min="0" max="0.2" step="0.01"
            value={params.zealotRatio}
            onChange={(e) => setParams({...params, zealotRatio: parseFloat(e.target.value)})}
            className="w-full accent-white h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
          />
          <p className="text-[10px] text-white/40 leading-relaxed">
            Zealots (Squares) never change their opinion, acting as permanent attractors for their local neighbors.
          </p>
        </div>

        {/* Media Control */}
        <div className="space-y-3">
          <div className="flex justify-between text-xs uppercase tracking-wider text-white/60">
            <span>Media Factor (Reach)</span>
            <span>{(params.influencerRatio * 100).toFixed(0)}%</span>
          </div>
          <input 
            type="range" min="0" max="0.05" step="0.005"
            value={params.influencerRatio}
            onChange={(e) => setParams({...params, influencerRatio: parseFloat(e.target.value)})}
            className="w-full accent-white h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
          />
           <p className="text-[10px] text-white/40 leading-relaxed">
            Influencers (Large Glow) have 5x the reach of normal agents and high resistance to change.
          </p>
        </div>

        <button 
          onClick={() => { onRestart(); onClose(); }}
          className="w-full py-3 mt-4 bg-white text-black font-medium text-xs uppercase tracking-widest rounded-lg hover:bg-white/90 transition-colors"
        >
          Apply & Respawn Society
        </button>
      </div>
    </GlassModal>
  );
};

export const AboutModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <GlassModal title="Manifesto" onClose={onClose}>
    <div className="space-y-6 font-light text-sm text-white/80 leading-relaxed">
      <p>
        <strong className="text-white block mb-2">Why are we Polarized?</strong>
        This simulation uses the <span className="text-white border-b border-white/20">Hegselmann-Krause Bounded Confidence Model</span> to visualize opinion dynamics in real-time.
      </p>
      <p>
        It demonstrates mathematically that when "Open Mindedness" drops below a critical threshold ($\epsilon &lt; 0.2$), consensus becomes impossible. Society fractures into isolated topological webs—echo chambers that can no longer hear one another.
      </p>
      <p>
        When you add <span className="text-white">Zealots</span> (who refuse to move) and <span className="text-white">Influencers</span> (who broadcast widely), the system stabilizes into permanent conflict.
      </p>
      <p className="italic text-white/40 pt-4">
        Built with intention.
      </p>
      
      <a 
        href="https://www.linkedin.com/in/muhammadfahadnauman/" 
        target="_blank" 
        rel="noreferrer"
        className="flex items-center gap-2 mt-6 text-xs uppercase tracking-widest text-white hover:text-cyan-400 transition-colors"
      >
        Connect on LinkedIn <ExternalLink size={12} />
      </a>
    </div>
  </GlassModal>
);

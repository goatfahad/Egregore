import React from 'react';
import { BookOpen, X, Calculator, Info, Waves, Zap } from 'lucide-react';

interface GuideProps {
  onClose: () => void;
  highlightTopic?: 'epsilon' | 'disinfo' | null;
}

export const SociophysicsGuide: React.FC<GuideProps> = ({ onClose, highlightTopic }) => {
  return (
    <div className="fixed bottom-12 left-8 z-50 w-80 max-h-[60vh] overflow-hidden flex flex-col bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl transition-all duration-500 animate-in fade-in slide-in-from-bottom-4">
      <div className="p-5 border-b border-white/10 flex justify-between items-center bg-white/5">
        <h3 className="text-xs uppercase tracking-[0.3em] font-light flex items-center gap-2">
          <BookOpen size={14} className="text-cyan-400" />
          Systems Guide
        </h3>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <X size={14} className="text-white/40" />
        </button>
      </div>

      <div className="p-5 space-y-6 overflow-y-auto font-light text-[11px] leading-relaxed text-white/70">
        <section className={`transition-all duration-500 ${highlightTopic === 'epsilon' ? 'bg-cyan-500/10 p-2 rounded-xl border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.1)]' : ''}`}>
          <h4 className="text-white mb-2 uppercase tracking-widest flex items-center gap-1.5">
            <Calculator size={10} className="text-cyan-400" />
            Bounded Confidence
          </h4>
          <p>
            The simulation follows the <strong>Hegselmann-Krause</strong> model. Agents only update their opinions by averaging with neighbors whose opinions fall within a confidence interval <strong>&epsilon;</strong>.
          </p>
          <div className="mt-2 p-2 bg-black/30 rounded border border-white/5 font-mono text-[9px] text-cyan-300">
            |&mu;<sub>i</sub>(t) - &mu;<sub>j</sub>(t)| &lt; &epsilon;
          </div>
        </section>

        <section className={`transition-all duration-500 ${highlightTopic === 'epsilon' ? 'bg-cyan-500/10 p-2 rounded-xl border border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.1)]' : ''}`}>
          <h4 className="text-white mb-2 uppercase tracking-widest flex items-center gap-1.5">
            <Info size={10} className="text-cyan-400" />
            Open-Mindedness (&epsilon;)
          </h4>
          <p>
            In a uniform distribution, if <strong>&epsilon; &lt; 0.2</strong>, society mathematically fractures into isolated clusters. This value (0.2) is known as the <strong>Hegselmann Point</strong>—the tipping point for collective consensus.
          </p>
        </section>

        <section className={`transition-all duration-500 ${highlightTopic === 'disinfo' ? 'bg-red-500/10 p-2 rounded-xl border border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : ''}`}>
          <h4 className="text-white mb-2 uppercase tracking-widest flex items-center gap-1.5">
            <Anchor size={10} className="text-red-400" />
            Disinformation
          </h4>
          <p>
            Represented as <strong>Static Anchor Nodes</strong>. These agents ignore the averaging rule and remain fixed at poles (0 or 1). They function as "Social Gravity Wells," capturing agents who wander too close to extreme ideological boundaries.
          </p>
        </section>

        <section>
          <h4 className="text-white mb-2 uppercase tracking-widest flex items-center gap-1.5">
            <Waves size={10} className="text-cyan-400" />
            Topological Rigidity
          </h4>
          <p>
            <strong>Global:</strong> Connections are based solely on opinion distance.
            <strong>Local:</strong> Connections require <em>both</em> opinion distance and physical proximity, simulating echo chambers.
          </p>
        </section>

        <section>
          <h4 className="text-white mb-2 uppercase tracking-widest flex items-center gap-1.5">
            <Zap size={10} className="text-cyan-400" />
            External Shock
          </h4>
          <p>
            Simulates a Black Swan event. 20% of the population is randomly repositioned and radicalized, forcing the social graph to re-calculate its connections and test its stability.
          </p>
        </section>
      </div>
    </div>
  );
};
import { Anchor } from 'lucide-react';

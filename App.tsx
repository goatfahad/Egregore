import React, { useState, useEffect, useRef } from 'react';
import { Info } from 'lucide-react';
import { Agent, AGENT_COUNT, SimulationParams, HEGSELMANN_POINT, Preset } from './types';
import { initializeAgents, updateSimulation, analyzeSociety, SocietyStats, injectAgents, triggerShock } from './lib/egregore-engine';
import { SimulationCanvas } from './components/SimulationCanvas';
import { GlassDock } from './components/GlassDock';
import { NoiseOverlay } from './components/NoiseOverlay';
import { OpinionHistogram } from './components/OpinionHistogram';
import { SettingsModal, AboutModal } from './components/Modals';
import { SociophysicsGuide } from './components/SociophysicsGuide';
import { PresetsModal } from './components/PresetsModal';

const App: React.FC = () => {
  // --- Simulation State ---
  const [agents, setAgents] = useState<Agent[]>([]);
  const [params, setParams] = useState<SimulationParams>({
    openMindedness: 0.12, 
    radicalization: 0.05, 
    algorithmMode: true,
    speed: 1.0,
    zealotRatio: 0.0,
    influencerRatio: 0.0,
  });

  // --- UI State ---
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [mathFocus, setMathFocus] = useState<'epsilon' | 'disinfo' | null>(null);

  // --- Statistics State ---
  const [stats, setStats] = useState<SocietyStats>({ histogram: [], variance: 0 });
  const statsTickRef = useRef(0);

  // --- Initialization ---
  const handleRestart = () => {
    setAgents(initializeAgents(AGENT_COUNT, params));
  };

  const handleInject = () => {
    setAgents(prev => injectAgents(prev, 10, params));
  };

  const handleShock = () => {
    setAgents(prev => triggerShock(prev));
  };

  const handleShowMath = (topic: 'epsilon' | 'disinfo') => {
    setMathFocus(topic);
    setShowGuide(true);
    // Clear highlight after 3 seconds
    setTimeout(() => setMathFocus(null), 3000);
  };

  const handleApplyPreset = (preset: Preset) => {
    const newParams = { ...params, ...preset.params };
    setParams(newParams);
    setAgents(initializeAgents(AGENT_COUNT, newParams));
  };

  useEffect(() => {
    handleRestart();
  }, []);

  // --- Game Loop ---
  const requestRef = useRef<number>(0);
  
  const tick = () => {
    setAgents(prevAgents => {
      const nextAgents = updateSimulation(prevAgents, params);
      
      statsTickRef.current++;
      if (statsTickRef.current % 5 === 0) {
        setStats(analyzeSociety(nextAgents));
      }
      
      return nextAgents;
    });
    requestRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(tick);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [params]); 

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black text-white font-sans selection:bg-pink-500/30">
      
      <div className="absolute inset-0 z-0 bg-[#060411]">
         <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-blue-900/40 rounded-full blur-[120px] animate-pulse-slow" />
         <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-900/30 rounded-full blur-[100px] animate-float" />
         <div className="absolute top-[40%] left-[40%] w-[50%] h-[50%] bg-cyan-900/20 rounded-full blur-[110px] animate-drift" />
      </div>

      <NoiseOverlay />

      <div className="relative z-10 w-full h-full mix-blend-screen">
        <SimulationCanvas 
          agents={agents} 
          openMindedness={params.openMindedness} 
          rigidity={params.algorithmMode} 
        />
      </div>

      <GlassDock 
        params={params} 
        setParams={setParams} 
        stats={stats} 
        onOpenSettings={() => setShowSettings(true)}
        onReset={handleRestart}
        onInject={handleInject}
        onShock={handleShock}
        onShowMath={handleShowMath}
        onOpenPresets={() => setShowPresets(true)}
      />

      <OpinionHistogram histogram={stats.histogram} />

      <div className="fixed top-8 left-8 z-30 pointer-events-none opacity-100">
        <h1 className="text-5xl font-light tracking-tighter text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">EGREGORE</h1>
        <p className="text-[10px] uppercase tracking-[0.3em] text-cyan-400 mt-2 ml-1">
          Complex Systems Simulation // Identity Dynamics
        </p>
      </div>

      {showGuide && <SociophysicsGuide onClose={() => setShowGuide(false)} highlightTopic={mathFocus} />}
      
      {!showGuide && (
        <button 
          onClick={() => setShowGuide(true)}
          className="fixed bottom-12 left-8 z-50 p-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full text-white/40 hover:text-white transition-all hover:scale-110 shadow-xl"
        >
          <Info size={20} />
        </button>
      )}

      <div className="fixed bottom-4 right-6 z-50">
        <button 
          onClick={() => setShowAbout(true)}
          className="text-[10px] text-white/40 uppercase tracking-widest hover:text-white hover:drop-shadow-glow transition-all duration-300"
        >
          Concept by M. Fahad Nauman
        </button>
      </div>

      {showSettings && (
        <SettingsModal 
          params={params} 
          setParams={setParams} 
          onClose={() => setShowSettings(false)} 
          onRestart={handleRestart}
        />
      )}
      
      {showPresets && (
        <PresetsModal 
          currentParams={params}
          onSelect={handleApplyPreset}
          onClose={() => setShowPresets(false)}
        />
      )}
      
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}

    </main>
  );
};

export default App;

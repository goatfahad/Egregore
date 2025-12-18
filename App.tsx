import React, { useState, useEffect, useRef } from 'react';
import { Agent, AGENT_COUNT, SimulationParams } from './types';
import { initializeAgents, updateSimulation, analyzeSociety, SocietyStats, injectAgents } from './lib/egregore-engine';
import { SimulationCanvas } from './components/SimulationCanvas';
import { GlassDock } from './components/GlassDock';
import { NoiseOverlay } from './components/NoiseOverlay';
import { OpinionHistogram } from './components/OpinionHistogram';
import { SettingsModal, AboutModal } from './components/Modals';

const App: React.FC = () => {
  // --- Simulation State ---
  const [agents, setAgents] = useState<Agent[]>([]);
  const [params, setParams] = useState<SimulationParams>({
    openMindedness: 0.12, 
    radicalization: 0.05,
    algorithmMode: false,
    speed: 1.0,
    zealotRatio: 0.0, // Default 0
    influencerRatio: 0.0, // Default 0
  });

  // --- UI State ---
  const [showSettings, setShowSettings] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  // --- Statistics State ---
  const [stats, setStats] = useState<SocietyStats>({ histogram: [], variance: 0 });
  const statsTickRef = useRef(0);

  // --- Initialization ---
  const handleRestart = () => {
    setAgents(initializeAgents(AGENT_COUNT, params));
  };

  const handleInject = () => {
    setAgents(prev => injectAgents(prev, 5, params));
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
      
      {/* 1. The Ethereal Background */}
      <div className="absolute inset-0 z-0 bg-[#0f0c29]">
         <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-purple-600/40 rounded-full blur-[120px] animate-pulse-slow" />
         <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-amber-600/30 rounded-full blur-[100px] animate-float" />
         <div className="absolute top-[40%] left-[40%] w-[50%] h-[50%] bg-blue-700/30 rounded-full blur-[110px] animate-drift" />
      </div>

      {/* 2. Texture Layer */}
      <NoiseOverlay />

      {/* 3. The Society */}
      <div className="relative z-10 w-full h-full mix-blend-screen">
        <SimulationCanvas agents={agents} openMindedness={params.openMindedness} />
      </div>

      {/* 4. The God Mode Controls */}
      <GlassDock 
        params={params} 
        setParams={setParams} 
        stats={stats} 
        onOpenSettings={() => setShowSettings(true)}
        onReset={handleRestart}
        onInject={handleInject}
      />

      {/* 5. The Data Viz */}
      <OpinionHistogram histogram={stats.histogram} />

      {/* 6. Typography / Title */}
      <div className="fixed top-8 left-8 z-30 pointer-events-none opacity-100">
        <h1 className="text-5xl font-light tracking-tighter text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">EGREGORE</h1>
        <p className="text-[10px] uppercase tracking-[0.3em] text-white/60 mt-2 ml-1">
          Neural Society v3.1 // Bounded Confidence Model
        </p>
      </div>

      {/* 7. Footer / Branding */}
      <div className="fixed bottom-4 right-6 z-50">
        <button 
          onClick={() => setShowAbout(true)}
          className="text-[10px] text-white/40 uppercase tracking-widest hover:text-white hover:drop-shadow-glow transition-all duration-300"
        >
          Concept by M. Fahad Nauman
        </button>
      </div>

      {/* 8. Modals */}
      {showSettings && (
        <SettingsModal 
          params={params} 
          setParams={setParams} 
          onClose={() => setShowSettings(false)} 
          onRestart={handleRestart}
        />
      )}
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}

    </main>
  );
};

export default App;

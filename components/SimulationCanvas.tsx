import React, { useRef, useLayoutEffect, useEffect } from 'react';
import { Agent, CANVAS_WIDTH, CANVAS_HEIGHT } from '../types';

interface SimulationCanvasProps {
  agents: Agent[];
  openMindedness: number;
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({ agents, openMindedness }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);

  // Handle Resize
  useLayoutEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      
      ctx.scale(dpr, dpr);
      
      const scaleX = window.innerWidth / CANVAS_WIDTH;
      const scaleY = window.innerHeight / CANVAS_HEIGHT;
      const scale = Math.max(scaleX, scaleY);
      
      (canvas as any)._scale = scale;
      (canvas as any)._offsetX = (window.innerWidth - CANVAS_WIDTH * scale) / 2;
      (canvas as any)._offsetY = (window.innerHeight - CANVAS_HEIGHT * scale) / 2;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Draw Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const render = () => {
      frameRef.current++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const scale = (canvas as any)._scale || 1;
      const offsetX = (canvas as any)._offsetX || 0;
      const offsetY = (canvas as any)._offsetY || 0;

      // --- LAYER 1: CONNECTIONS ---
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'; 
      ctx.beginPath();

      // Pre-calc positions
      const positions = new Float32Array(agents.length * 2);
      for(let i=0; i<agents.length; i++) {
        positions[i*2] = agents[i].x * scale + offsetX;
        positions[i*2+1] = agents[i].y * scale + offsetY;
      }

      const baseRadius = 150 * scale;
      const baseRadiusSq = baseRadius * baseRadius;
      // Influencer reach squared (4x radius)
      const influencerRadiusSq = (baseRadius * 4) ** 2;

      for (let i = 0; i < agents.length; i++) {
        const ax = positions[i*2];
        const ay = positions[i*2+1];
        
        for (let j = i + 1; j < agents.length; j++) {
            if (Math.abs(agents[i].opinion - agents[j].opinion) < openMindedness) {
                const bx = positions[j*2];
                const by = positions[j*2+1];
                const dx = ax - bx;
                const dy = ay - by;
                const distSq = dx*dx + dy*dy;
                
                // Check if connection is possible based on either agent's reach
                const maxReachSq = (agents[i].isInfluencer || agents[j].isInfluencer) 
                                   ? influencerRadiusSq 
                                   : baseRadiusSq;

                if (distSq < maxReachSq) {
                    ctx.moveTo(ax, ay);
                    ctx.lineTo(bx, by);
                }
            }
        }
      }
      ctx.stroke();

      // --- LAYER 2: AGENT GLOWS ---
      ctx.globalCompositeOperation = 'screen'; 
      
      for (let i=0; i<agents.length; i++) {
        const agent = agents[i];
        const x = positions[i*2];
        const y = positions[i*2+1];
        
        const hue = 190 + (agent.opinion * 150); 
        
        let radius = 20 * scale;
        let alpha = 0.6;
        
        // Influencers have pulsating massive aura
        if (agent.isInfluencer) {
            const pulse = Math.sin(frameRef.current * 0.05) * 0.5 + 1.5; // 1.0 to 2.0
            radius = 60 * scale * pulse;
            alpha = 0.4;
        }

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `hsla(${hue}, 100%, 70%, ${alpha})`);
        gradient.addColorStop(0.5, `hsla(${hue}, 100%, 50%, 0.1)`);
        gradient.addColorStop(1, `hsla(${hue}, 100%, 50%, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- LAYER 3: CORES (IDENTITY) ---
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#FFFFFF';
      
      for (let i=0; i<agents.length; i++) {
          const x = positions[i*2];
          const y = positions[i*2+1];
          
          if (agents[i].isZealot) {
              // Draw Square for Zealots
              const size = 6 * scale;
              ctx.fillRect(x - size/2, y - size/2, size, size);
          } else {
              // Draw Dot for Normies/Influencers
              ctx.beginPath();
              // Influencers have slightly larger core
              const coreSize = agents[i].isInfluencer ? 3 * scale : 1.5 * scale;
              ctx.arc(x, y, coreSize, 0, Math.PI * 2);
              ctx.fill();
          }
      }
    };

    render();

  }, [agents, openMindedness]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full pointer-events-none"
    />
  );
};

import React, { useRef, useLayoutEffect, useEffect } from 'react';
import { Agent, CANVAS_WIDTH, CANVAS_HEIGHT } from '../types';

interface SimulationCanvasProps {
  agents: Agent[];
  openMindedness: number;
  rigidity: boolean;
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({ agents, openMindedness, rigidity }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);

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

      const CELL_SIZE = (rigidity ? 60 : 250) * scale;
      const cols = Math.ceil(canvas.width / CELL_SIZE);
      const rows = Math.ceil(canvas.height / CELL_SIZE);
      const grid: number[][] = new Array(cols * rows);
      for(let i=0; i<grid.length; i++) grid[i] = [];

      const positions = new Float32Array(agents.length * 2);
      for(let i=0; i<agents.length; i++) {
        const x = agents[i].x * scale + offsetX;
        const y = agents[i].y * scale + offsetY;
        positions[i*2] = x;
        positions[i*2+1] = y;
        
        const c = Math.floor(x / CELL_SIZE);
        const r = Math.floor(y / CELL_SIZE);
        if (c >= 0 && c < cols && r >= 0 && r < rows) {
          grid[r * cols + c].push(i);
        }
      }

      // --- LAYER 1: CONNECTIONS ---
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = openMindedness > 0.9 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.04)';
      ctx.beginPath();

      const baseRadiusSq = CELL_SIZE ** 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
           const cellIdx = r * cols + c;
           const cellAgents = grid[cellIdx];
           const neighborCells = [cellIdx, cellIdx + 1, cellIdx + cols, cellIdx + cols + 1, cellIdx + cols - 1];

           for (const i of cellAgents) {
             for (const nIdx of neighborCells) {
               if (nIdx < 0 || nIdx >= grid.length) continue;
               const neighborAgents = grid[nIdx];
               for (const j of neighborAgents) {
                 if (j <= i) continue;
                 if (Math.abs(agents[i].opinion - agents[j].opinion) < openMindedness) {
                    const ax = positions[i*2];
                    const ay = positions[i*2+1];
                    const bx = positions[j*2];
                    const by = positions[j*2+1];
                    const dx = ax - bx;
                    const dy = ay - by;
                    if (dx*dx + dy*dy < baseRadiusSq) {
                       ctx.moveTo(ax, ay);
                       ctx.lineTo(bx, by);
                    }
                 }
               }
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
        
        let hue = 190 + (agent.opinion * 150); 
        let alpha = 0.5;
        let radius = 10 * scale;

        if (agent.isAnchor) {
           hue = 0; // Harsh Red for Disinfo
           alpha = 0.8;
           radius = 15 * scale;
        } else if (agent.isInfluencer) {
            const pulse = Math.sin(frameRef.current * 0.05) * 0.5 + 1.5; 
            radius = 40 * scale * pulse;
            alpha = 0.4;
        }

        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `hsla(${hue}, 100%, 70%, ${alpha})`);
        gradient.addColorStop(1, `hsla(${hue}, 100%, 50%, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- LAYER 3: CORES ---
      ctx.globalCompositeOperation = 'source-over';
      for (let i=0; i<agents.length; i++) {
          const x = positions[i*2];
          const y = positions[i*2+1];
          const agent = agents[i];
          ctx.fillStyle = agent.isAnchor ? '#FF3333' : '#FFFFFF';
          
          if (agent.isZealot || agent.isAnchor) {
              const size = (agent.isAnchor ? 6 : 4) * scale;
              ctx.fillRect(x - size/2, y - size/2, size, size);
          } else {
              ctx.beginPath();
              const coreSize = agent.isInfluencer ? 2.5 * scale : 0.8 * scale; 
              ctx.arc(x, y, coreSize, 0, Math.PI * 2);
              ctx.fill();
          }
      }
    };

    render();
  }, [agents, openMindedness, rigidity]);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full pointer-events-none"
    />
  );
};

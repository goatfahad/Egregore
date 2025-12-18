export interface Agent {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  opinion: number; // 0.0 to 1.0
  isZealot?: boolean;
  isInfluencer?: boolean;
}

export interface SimulationParams {
  openMindedness: number; // Epsilon: Confidence threshold
  radicalization: number; // Noise: Random jitter
  algorithmMode: boolean; // Force clustering logic toggle
  speed: number;
  zealotRatio: number; // 0.0 to 0.1
  influencerRatio: number; // 0.0 to 0.05
}

export const CANVAS_WIDTH = 1920;
export const CANVAS_HEIGHT = 1080;
export const AGENT_COUNT = 3200;

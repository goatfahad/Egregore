import { Agent, CANVAS_HEIGHT, CANVAS_WIDTH, SimulationParams, HEGSELMANN_POINT } from '../types';

export const initializeAgents = (count: number, params?: Partial<SimulationParams>): Agent[] => {
  const zealotRatio = params?.zealotRatio || 0;
  const influencerRatio = params?.influencerRatio || 0;

  return Array.from({ length: count }, (_, i) => createAgent(i, zealotRatio, influencerRatio));
};

const createAgent = (id: number, zealotRatio: number, influencerRatio: number): Agent => {
  const rand = Math.random();
  const isZealot = rand < zealotRatio;
  const isInfluencer = !isZealot && (Math.random() < influencerRatio);

  return {
    id,
    x: Math.random() * CANVAS_WIDTH,
    y: Math.random() * CANVAS_HEIGHT,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    opinion: Math.random(),
    isZealot,
    isInfluencer,
    isAnchor: false
  };
};

export const injectAgents = (currentAgents: Agent[], count: number, params: SimulationParams): Agent[] => {
  const maxId = currentAgents.reduce((max, a) => Math.max(max, a.id), 0);
  const newAgents = Array.from({ length: count }, (_, i) => 
    createAgent(maxId + 1 + i, params.zealotRatio, params.influencerRatio)
  );
  return [...currentAgents, ...newAgents];
};

export const triggerShock = (agents: Agent[]): Agent[] => {
  return agents.map(agent => {
    if (Math.random() < 0.2) { // 20% affected
      return {
        ...agent,
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        opinion: Math.random(),
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
      };
    }
    return agent;
  });
};

const GRID_CELL_SIZE = 150;
const COLS = Math.ceil(CANVAS_WIDTH / GRID_CELL_SIZE);
const ROWS = Math.ceil(CANVAS_HEIGHT / GRID_CELL_SIZE);

const getGridIndex = (x: number, y: number): number => {
  const col = Math.floor(x / GRID_CELL_SIZE);
  const row = Math.floor(y / GRID_CELL_SIZE);
  const c = Math.max(0, Math.min(COLS - 1, col));
  const r = Math.max(0, Math.min(ROWS - 1, row));
  return r * COLS + c;
};

export const updateSimulation = (agents: Agent[], params: SimulationParams): Agent[] => {
  const baseInteractionRadius = params.algorithmMode ? 60 : 250; 
  const attractionStrength = 0.025; 
  const friction = 0.93; 

  const grid: number[][] = new Array(COLS * ROWS);
  for(let i=0; i<grid.length; i++) grid[i] = [];

  for (let i = 0; i < agents.length; i++) {
    const idx = getGridIndex(agents[i].x, agents[i].y);
    grid[idx].push(i);
  }

  // Handle Dynamic "Anchor" creation based on Disinfo slider
  // Disinfo creates permanent extremist anchors that pull others
  const anchorCount = Math.floor(params.radicalization * 100);
  
  return agents.map((agent, i) => {
    // If agent is one of the designated anchors (first N based on slider)
    const isActuallyAnchor = i < anchorCount;
    if (isActuallyAnchor) {
      // Anchors are static and extreme
      const fixedOpinion = (i % 2 === 0) ? 0.01 : 0.99; // Extreme poles
      return {
        ...agent,
        isAnchor: true,
        opinion: fixedOpinion,
        vx: 0,
        vy: 0
      };
    }

    if (agent.isZealot) {
      let newX = agent.x + agent.vx;
      let newY = agent.y + agent.vy;
      if (newX < 0 || newX > CANVAS_WIDTH) agent.vx *= -1;
      if (newY < 0 || newY > CANVAS_HEIGHT) agent.vy *= -1;
      return {
        ...agent,
        x: Math.max(0, Math.min(CANVAS_WIDTH, newX)),
        y: Math.max(0, Math.min(CANVAS_HEIGHT, newY)),
        vx: agent.vx * 0.99 + (Math.random() - 0.5) * 0.01,
        vy: agent.vy * 0.99 + (Math.random() - 0.5) * 0.01,
      };
    }

    let opinionSum = agent.opinion;
    let count = 1;
    let forceX = 0;
    let forceY = 0;
    
    const opinionInertia = agent.isInfluencer ? 0.005 : 0.08; 

    const col = Math.floor(agent.x / GRID_CELL_SIZE);
    const row = Math.floor(agent.y / GRID_CELL_SIZE);

    for (let r = row - 1; r <= row + 1; r++) {
      if (r < 0 || r >= ROWS) continue;
      for (let c = col - 1; c <= col + 1; c++) {
        if (c < 0 || c >= COLS) continue;
        
        const cellIndex = r * COLS + c;
        const neighbors = grid[cellIndex];
        
        for (const j of neighbors) {
           if (i === j) continue;
           const neighbor = agents[j];
           const dx = neighbor.x - agent.x;
           const dy = neighbor.y - agent.y;
           
           const effectiveRadius = neighbor.isInfluencer ? baseInteractionRadius * 3 : baseInteractionRadius;
           
           if (Math.abs(dx) > effectiveRadius || Math.abs(dy) > effectiveRadius) continue;

           const distSq = dx * dx + dy * dy;

           if (distSq < effectiveRadius * effectiveRadius) {
             const opinionDiff = Math.abs(neighbor.opinion - agent.opinion);
             
             // The Bounded Confidence Rule
             if (opinionDiff < params.openMindedness) {
               const weight = (neighbor.isInfluencer || neighbor.isZealot || neighbor.isAnchor) ? 8 : 1;
               opinionSum += neighbor.opinion * weight;
               count += weight;

               const dist = Math.sqrt(distSq);
               if (dist > 15) { 
                 const pull = attractionStrength * (neighbor.isInfluencer ? 2 : 1);
                 forceX += (dx / dist) * pull;
                 forceY += (dy / dist) * pull;
               }
             } 
           }
        }
      }
    }

    const targetOpinion = opinionSum / count;
    // Base radicalization adds a tiny bit of random drift, but slider now also creates Anchors
    const noise = (Math.random() - 0.5) * (params.radicalization * 0.02);
    
    let newOpinion = agent.opinion + (targetOpinion - agent.opinion) * opinionInertia + noise;
    
    // Total Consensus behavior: if open mindedness is extremely high, accelerate convergence
    if (params.openMindedness > 0.8) {
       newOpinion = agent.opinion + (targetOpinion - agent.opinion) * 0.3;
    }

    newOpinion = Math.max(0, Math.min(1, newOpinion));

    let newVx = (agent.vx + forceX) * friction;
    let newVy = (agent.vy + forceY) * friction;

    newVx += (Math.random() - 0.5) * 0.05;
    newVy += (Math.random() - 0.5) * 0.05;

    let newX = agent.x + newVx;
    let newY = agent.y + newVy;

    if (newX < 0) { newX = 0; newVx *= -1; }
    if (newX > CANVAS_WIDTH) { newX = CANVAS_WIDTH; newVx *= -1; }
    if (newY < 0) { newY = 0; newVy *= -1; }
    if (newY > CANVAS_HEIGHT) { newY = CANVAS_HEIGHT; newVy *= -1; }

    return {
      ...agent,
      x: newX,
      y: newY,
      vx: newVx,
      vy: newVy,
      opinion: newOpinion,
      isAnchor: isActuallyAnchor
    };
  });
};

export interface SocietyStats {
  histogram: number[];
  variance: number;
}

export const analyzeSociety = (agents: Agent[]): SocietyStats => {
  const bins = 20;
  const histogram = new Array(bins).fill(0);
  let sum = 0;
  let sumSq = 0;

  for (const agent of agents) {
    const binIndex = Math.min(bins - 1, Math.floor(agent.opinion * bins));
    histogram[binIndex]++;
    sum += agent.opinion;
    sumSq += agent.opinion * agent.opinion;
  }

  const mean = sum / agents.length;
  const variance = (sumSq / agents.length) - (mean * mean);

  return { histogram, variance };
};

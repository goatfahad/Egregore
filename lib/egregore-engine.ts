import { Agent, CANVAS_HEIGHT, CANVAS_WIDTH, SimulationParams } from '../types';

export const initializeAgents = (count: number, params?: Partial<SimulationParams>): Agent[] => {
  const zealotRatio = params?.zealotRatio || 0;
  const influencerRatio = params?.influencerRatio || 0;

  return Array.from({ length: count }, (_, i) => {
    const rand = Math.random();
    const isZealot = rand < zealotRatio;
    // Influencers are mutually exclusive from Zealots for simplicity in this implementation, 
    // or checks strictly (if not zealot, check influencer).
    const isInfluencer = !isZealot && (Math.random() < influencerRatio);

    return {
      id: i,
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * CANVAS_HEIGHT,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      opinion: Math.random(), // 0 = Cyan, 1 = Pink
      isZealot,
      isInfluencer,
    };
  });
};

export const updateSimulation = (agents: Agent[], params: SimulationParams): Agent[] => {
  const interactionRadius = 150; // Base Physical range
  const attractionStrength = 0.025; 
  const friction = 0.93; 
  
  return agents.map((agent, i) => {
    // 1. Zealot Logic: They do not change opinion and move very little (stubborn)
    if (agent.isZealot) {
      // Just apply physics (drift) but no opinion change or social gravity
      let newX = agent.x + agent.vx;
      let newY = agent.y + agent.vy;
      
      // Simple bounce
      if (newX < 0 || newX > CANVAS_WIDTH) agent.vx *= -1;
      if (newY < 0 || newY > CANVAS_HEIGHT) agent.vy *= -1;
      
      return {
        ...agent,
        x: Math.max(0, Math.min(CANVAS_WIDTH, newX)),
        y: Math.max(0, Math.min(CANVAS_HEIGHT, newY)),
        // Zealots drift slowly
        vx: agent.vx * 0.99 + (Math.random() - 0.5) * 0.01,
        vy: agent.vy * 0.99 + (Math.random() - 0.5) * 0.01,
      };
    }

    let opinionSum = agent.opinion;
    let count = 1;
    let forceX = 0;
    let forceY = 0;
    
    // Influencers have high mass/inertia if they are the agent being updated
    const opinionInertia = agent.isInfluencer ? 0.005 : 0.08; 

    // Optimized Neighbor Loop
    for (let j = 0; j < agents.length; j++) {
      if (i === j) continue;
      const neighbor = agents[j];

      const dx = neighbor.x - agent.x;
      const dy = neighbor.y - agent.y;
      
      // Reach: Influencers can be seen from far away
      const effectiveRadius = neighbor.isInfluencer ? interactionRadius * 4 : interactionRadius;

      // Quick bounding box check (Optimized for max possible reach to avoid missing influencers)
      // Since influencers are rare, we can relax this or just skip BB for simplicity in V2
      if (Math.abs(dx) > effectiveRadius || Math.abs(dy) > effectiveRadius) continue;

      const distSq = dx * dx + dy * dy;

      if (distSq < effectiveRadius * effectiveRadius) {
        
        // Bounded Confidence Check
        const opinionDiff = Math.abs(neighbor.opinion - agent.opinion);
        
        if (opinionDiff < params.openMindedness) {
          // Weighted Influence: Zealots and Influencers pull harder
          const weight = (neighbor.isInfluencer || neighbor.isZealot) ? 5 : 1;
          
          opinionSum += neighbor.opinion * weight;
          count += weight;

          // Physical Drift
          const dist = Math.sqrt(distSq);
          if (dist > 20) { 
            // Pull strength
            const pull = attractionStrength * (neighbor.isInfluencer ? 2 : 1);
            forceX += (dx / dist) * pull;
            forceY += (dy / dist) * pull;
          }
        } 
      }
    }

    // Update Opinion
    const targetOpinion = opinionSum / count;
    const noise = (Math.random() - 0.5) * params.radicalization * 0.05;
    
    let newOpinion = agent.opinion + (targetOpinion - agent.opinion) * opinionInertia + noise;
    newOpinion = Math.max(0, Math.min(1, newOpinion));

    // Update Physics
    let newVx = (agent.vx + forceX) * friction;
    let newVy = (agent.vy + forceY) * friction;

    // Brownian motion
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

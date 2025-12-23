export interface Agent {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  opinion: number; // 0.0 to 1.0
  isZealot?: boolean;
  isInfluencer?: boolean;
  isAnchor?: boolean; // Static disinformation node
}

export interface SimulationParams {
  openMindedness: number; // Epsilon: Confidence threshold
  radicalization: number; // Disinfo level
  algorithmMode: boolean; // Topological Rigidity (Locality vs Global)
  speed: number;
  zealotRatio: number;
  influencerRatio: number;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  params: Partial<SimulationParams>;
  icon: string;
}

export const CANVAS_WIDTH = 1920;
export const CANVAS_HEIGHT = 1080;
export const AGENT_COUNT = 3200;
export const HEGSELMANN_POINT = 0.2;

export const SOCIAL_PRESETS: Preset[] = [
  {
    id: 'echo-chamber',
    name: 'The Echo Chamber',
    description: 'Low confidence interval meets high locality. Society fragments into dozens of tiny, isolated "truth" bubbles.',
    params: { openMindedness: 0.05, radicalization: 0.0, algorithmMode: true },
    icon: 'Ghost'
  },
  {
    id: 'global-village',
    name: 'Global Village',
    description: 'High open-mindedness and global connectivity. Society converges to a singular glowing core of consensus.',
    params: { openMindedness: 0.45, radicalization: 0.0, algorithmMode: false },
    icon: 'Globe'
  },
  {
    id: 'great-divide',
    name: 'The Great Divide',
    description: 'Moderate disinfo anchors at the poles pull a fragile society into two warring halves.',
    params: { openMindedness: 0.18, radicalization: 0.65, algorithmMode: true },
    icon: 'Split'
  },
  {
    id: 'totalitarian-sink',
    name: 'Totalitarian Sink',
    description: 'High disinformation and low open-mindedness. All independent thought is captured by extremist gravity wells.',
    params: { openMindedness: 0.12, radicalization: 0.95, algorithmMode: false },
    icon: 'Anchor'
  },
  {
    id: 'hegselmann-edge',
    name: 'Hegselmann Edge',
    description: 'Set exactly at the phase transition point (0.2). Watch as consensus tries to form but repeatedly fractures.',
    params: { openMindedness: 0.20, radicalization: 0.05, algorithmMode: true },
    icon: 'Activity'
  }
];

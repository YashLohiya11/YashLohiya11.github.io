// The hero graph: Yash, the projects, the skills behind them, and education.
// x/y are fractions of the canvas; the layout script settles overlaps.
import { SHOW_STREAMING } from './site';

export type GraphNode = {
  id: string;
  label: string;
  kind: 'me' | 'project' | 'skill' | 'edu';
  x: number;
  y: number;
  sub?: string;
  href?: string;
};

const base: GraphNode[] = [
  { id: 'me', label: 'Yash Lohiya', kind: 'me', x: 0.5, y: 0.5 },
  { id: 'iot', label: 'Smart-home devices', sub: 'from encrypted traffic', kind: 'project', x: 0.27, y: 0.24, href: '#iot-fingerprinting' },
  { id: 'tkgc', label: 'Review paper', sub: 'draft, with a team', kind: 'project', x: 0.8, y: 0.24, href: '#tkgc-review' },
  { id: 'chat', label: 'AI Chat Exporter', sub: '26 daily users', kind: 'project', x: 0.76, y: 0.77, href: '#ai-chat-exporter' },
  { id: 'python', label: 'Python', kind: 'skill', x: 0.52, y: 0.06 },
  { id: 'pytorch', label: 'PyTorch', kind: 'skill', x: 0.07, y: 0.46 },
  { id: 'sklearn', label: 'scikit-learn', kind: 'skill', x: 0.1, y: 0.05 },
  { id: 'vae', label: 'Autoencoders', kind: 'skill', x: 0.28, y: 0.48 },
  { id: 'kg', label: 'Knowledge graphs', kind: 'skill', x: 0.88, y: 0.45 },
  { id: 'js', label: 'JavaScript', kind: 'skill', x: 0.93, y: 0.61 },
  { id: 'node', label: 'Node.js', kind: 'skill', x: 0.64, y: 0.94 },
  { id: 'vit', label: 'VIT Vellore', kind: 'edu', x: 0.17, y: 0.72 },
  { id: 'cert', label: 'Oracle AI certificate', kind: 'edu', x: 0.33, y: 0.92 },
];
const baseEdges: [string, string][] = [
  ['me', 'iot'], ['me', 'tkgc'], ['me', 'chat'], ['me', 'vit'], ['me', 'cert'],
  ['iot', 'python'], ['iot', 'pytorch'], ['iot', 'sklearn'], ['iot', 'vae'],
  ['tkgc', 'kg'],
  ['chat', 'js'], ['chat', 'node'],
];

// With the streaming project on, a few nodes move to make room for it.
const moved: Record<string, [number, number]> = {
  python: [0.07, 0.4], pytorch: [0.09, 0.56], vae: [0.5, 0.07], node: [0.94, 0.93],
  vit: [0.4, 0.93], cert: [0.63, 0.94], chat: [0.82, 0.74],
};

export const nodes: GraphNode[] = SHOW_STREAMING
  ? [
      ...base.map((n) => (moved[n.id] ? { ...n, x: moved[n.id][0], y: moved[n.id][1] } : n)),
      { id: 'stream', label: 'Video quality agent', sub: 'learns by trial and error', kind: 'project', x: 0.27, y: 0.74, href: '#video-streaming' },
    ]
  : base;

export const edges: [string, string][] = SHOW_STREAMING
  ? [...baseEdges, ['me', 'stream'], ['stream', 'python'], ['stream', 'pytorch']]
  : baseEdges;

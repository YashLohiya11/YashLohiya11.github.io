// The hero graph: Yash, the projects, the skills behind them, and education.
// x/y are fractions of the canvas; the layout script settles overlaps.

export type GraphNode = {
  id: string;
  label: string;
  kind: 'me' | 'project' | 'skill' | 'edu';
  x: number;
  y: number;
  sub?: string;
  href?: string;
};

export const nodes: GraphNode[] = [
  { id: 'me', label: 'Yash Lohiya', kind: 'me', x: 0.5, y: 0.5 },
  { id: 'iot', label: 'IoT Fingerprinting', sub: '99.3% accuracy', kind: 'project', x: 0.24, y: 0.25, href: '/work/iot-fingerprinting/' },
  { id: 'tkgc', label: 'TKGC Review', sub: '6 datasets', kind: 'project', x: 0.78, y: 0.22, href: '/work/tkgc-review/' },
  { id: 'chat', label: 'AI Chat Exporter', sub: '3 platforms', kind: 'project', x: 0.74, y: 0.8, href: '/work/ai-chat-exporter/' },
  { id: 'vit', label: 'VIT · B.Tech CSE', kind: 'edu', x: 0.22, y: 0.8 },
  { id: 'oci', label: 'OCI GenAI cert', kind: 'edu', x: 0.1, y: 0.95 },
  { id: 'python', label: 'Python', kind: 'skill', x: 0.52, y: 0.08 },
  { id: 'pytorch', label: 'PyTorch', kind: 'skill', x: 0.06, y: 0.48 },
  { id: 'sklearn', label: 'Scikit-learn', kind: 'skill', x: 0.1, y: 0.06 },
  { id: 'vae', label: 'VAEs', kind: 'skill', x: 0.36, y: 0.42 },
  { id: 'kg', label: 'Knowledge graphs', kind: 'skill', x: 0.94, y: 0.44 },
  { id: 'js', label: 'JavaScript', kind: 'skill', x: 0.94, y: 0.62 },
  { id: 'node', label: 'Node.js', kind: 'skill', x: 0.52, y: 0.95 },
];

export const edges: [string, string][] = [
  ['me', 'iot'], ['me', 'tkgc'], ['me', 'chat'], ['me', 'vit'],
  ['vit', 'oci'],
  ['iot', 'python'], ['iot', 'pytorch'], ['iot', 'sklearn'], ['iot', 'vae'],
  ['tkgc', 'python'], ['tkgc', 'kg'],
  ['chat', 'js'], ['chat', 'node'],
];

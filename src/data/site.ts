// Single source of truth for personal details. Everything here comes from
// Yash's resume (Nov 2026). Edit this file to update the whole site.

export const profile = {
  name: 'Yash Lohiya',
  role: 'Computer Science student, focused on AI and ML',
  // One-line pitch shown at the top of the home page. TODO(Yash): confirm wording.
  pitch:
    'B.Tech CSE at VIT Vellore. I build machine learning models and the software around them, from PyTorch pipelines to a Firefox extension people install.',
  // TODO(Yash): confirm what you are looking for, and from when.
  lookingFor: 'Open to ML and software engineering internships for summer 2027.',
  location: 'Vellore, India',
  email: 'yashlohiya75@gmail.com',
  // Phone number deliberately left off the public site (default; ask Yash).
  links: {
    github: 'https://github.com/YashLohiya11',
    linkedin: 'https://www.linkedin.com/in/yash-lohiya-343b0731b/',
  },
  resumePdf: '/Yash-Lohiya-Resume.pdf',
};

export const education = {
  school: 'Vellore Institute of Technology',
  place: 'Vellore, India',
  degree: 'B.Tech in Computer Science and Engineering',
  expected: 'May 2028',
  cgpa: '8.63',
  coursework: [
    'Data Structures and Algorithms',
    'Design and Analysis of Algorithms',
    'Object-Oriented Programming',
    'Theory of Computation',
    'Database Systems',
    'Computer Networks',
    'Operating Systems',
    'Computer Architecture',
  ],
};

// Grouped exactly as on the resume. `projects` lists the slugs of the
// project pages that use the skill, so the site can link skill -> proof.
export const skills: { group: string; items: { name: string; projects?: string[] }[] }[] = [
  {
    group: 'Programming languages',
    items: [
      { name: 'Python', projects: ['tkgc-review', 'iot-fingerprinting'] },
      { name: 'JavaScript', projects: ['ai-chat-exporter'] },
      { name: 'C' },
      { name: 'C++' },
      { name: 'Java' },
      { name: 'SQL' },
      { name: 'HTML' },
      { name: 'CSS' },
    ],
  },
  {
    group: 'Machine learning',
    items: [
      { name: 'PyTorch', projects: ['iot-fingerprinting'] },
      { name: 'Scikit-Learn', projects: ['iot-fingerprinting'] },
      { name: 'NumPy' },
      { name: 'Pandas' },
      { name: 'Streamlit' },
    ],
  },
  {
    group: 'Web and tools',
    items: [
      { name: 'Node.js', projects: ['ai-chat-exporter'] },
      { name: 'React.js' },
      { name: 'Git and GitHub', projects: ['ai-chat-exporter'] },
      { name: 'VS Code' },
    ],
  },
  {
    group: 'CS fundamentals',
    items: [
      { name: 'Object-oriented design' },
      { name: 'Complexity analysis' },
      { name: 'Memory management' },
    ],
  },
];

export const certifications = [
  {
    name: 'Oracle Cloud Infrastructure 2025 Certified Generative AI Professional',
    issuer: 'Oracle University',
    date: 'July 2026',
    credentialId: '103494025OCI25GAIOCP',
    url: 'https://catalog-education.oracle.com/apex/f?p=1010:2:111848949928720::::P2_AUTHCODE,P2_AUTH_KEY,P2_ARG_INVALID_CNT:dX286627Dn26L,gTDWM286555YRlc4544MmXX,0',
  },
];

// /now page. TODO(Yash): rewrite in your own words; update monthly.
export const now = {
  updated: '2026-11-29',
  items: [
    'Co-authoring a review paper on temporal knowledge graph completion.',
    'Maintaining AI Chat Exporter, a Firefox extension (v1.3.1).',
    'Third year of B.Tech CSE at VIT Vellore.',
  ],
};

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/about/', label: 'About' },
  { href: '/resume/', label: 'Resume' },
  { href: '/contact/', label: 'Contact' },
];

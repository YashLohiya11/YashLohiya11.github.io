// Single source of truth for personal details. Everything here comes from
// Yash's resume (Nov 2026). Edit this file to update the whole site.

export const profile = {
  name: 'Yash Lohiya',
  role: 'Computer Science student, focused on AI and ML',
  // Short description used for search results and link previews.
  pitch:
    'Computer Science student at VIT Vellore. I train machine learning models that work on messy, real data, and I ship the software around them.',
  lookingFor: 'Open to ML and software engineering internships for summer 2027.',
  location: 'Vellore, India',
  email: 'yashlohiya75@gmail.com',
  // Phone number deliberately left off the public site (default; ask Yash).
  links: {
    github: 'https://github.com/YashLohiya11',
    linkedin: 'https://www.linkedin.com/in/yash-lohiya-343b0731b/',
  },
  resumePdf: '/Yash-Lohiya-Resume.pdf',
  resumeDrive: 'https://drive.google.com/file/d/1nGQhO-htyLFO1V40NBElGYhsw4mDJtHO/view',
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

// /now page. Update this every month or so.
export const now = {
  updated: '2026-11-30',
  items: [
    'Training and tuning ML models. Most of my time goes into the IoT fingerprinting project: a classifier that names smart-home devices from the timing of their encrypted traffic (99.3% test accuracy), plus a Variational Autoencoder that flags devices it has never seen.',
    'Co-authoring a review of temporal knowledge graph completion, comparing models across six benchmark datasets on MRR and Hits@K. Still in progress.',
    'Keeping AI Chat Exporter up to date on Firefox Add-ons as Claude, ChatGPT and Gemini change their pages. It is on v1.3.1.',
    'Third year of B.Tech Computer Science at VIT Vellore, and looking for an ML or software internship for summer 2027.',
  ],
  // Short versions for the "Right now" panel in the Get in touch section.
  short: [
    { what: 'Training ML models', detail: 'IoT device fingerprinting from encrypted traffic' },
    { what: 'Co-authoring a review', detail: 'Temporal knowledge graph completion, in progress' },
    { what: 'Maintaining', detail: 'AI Chat Exporter on Firefox Add-ons, v1.3.1' },
    { what: 'Looking for', detail: 'An ML or software internship, summer 2027' },
  ],
};

// The site is one long page. These are its sections, in scroll order; the
// header nav, the progress rail and the old-page redirects all read this.
export const sections = [
  { id: 'top', label: 'Home', hint: 'Intro and a map of my work' },
  { id: 'work', label: 'Work', hint: '3 featured projects, 3 smaller ones' },
  { id: 'about', label: 'About', hint: "Who I am and what I'm doing now" },
  { id: 'resume', label: 'Resume', hint: 'Education, skills, certification' },
  { id: 'contact', label: 'Contact', hint: 'Email, LinkedIn, GitHub' },
];

export const nav = [
  { href: '/#work', label: 'Work' },
  { href: '/#about', label: 'About' },
  { href: '/#resume', label: 'Resume' },
];

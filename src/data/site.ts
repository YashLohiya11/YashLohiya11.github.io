// Single source of truth for personal details. Edit this file to update the
// whole site. Keep every number here traceable to a repository or a profile.

// The reinforcement-learning project (video streaming) stays off the site until
// this is true. It switches on the project page, the live demo, the graph node,
// the line in the brief and the skill.
export const SHOW_STREAMING = false;

export const profile = {
  name: 'Yash Lohiya',
  role: 'Computer Science student, machine learning and software',
  // Used for search results and link previews.
  pitch:
    'Computer Science student at VIT Vellore, India. I train and test machine learning models, and I publish a Firefox extension people use. Open to internships.',
  location: 'Vellore, India',
  email: 'yashlohiya75@gmail.com',
  // The phone number stays off the public site and out of this repository.
  links: {
    github: 'https://github.com/YashLohiya11',
    linkedin: 'https://www.linkedin.com/in/yash-lohiya-343b0731b/',
    leetcode: 'https://leetcode.com/u/YashLohiya/',
  },
  resumePdf: '/Yash-Lohiya-Resume.pdf',
};

export const looking = {
  headline: 'Open to ML and software internships',
  facts: [
    { label: 'Available', value: 'Any month, including summer 2027' },
    { label: 'Location', value: 'Can relocate, or work remotely' },
    { label: 'Graduating', value: 'May 2028' },
  ],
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
    'Artificial Intelligence',
    'Operating Systems',
    'Computer Networks',
    'Database Systems',
    'Compiler Design',
    'Object-Oriented Programming',
    'Computer Architecture',
    'Theory of Computation',
  ],
  thisSemester: ['Machine Learning', 'Reinforcement Learning'],
};

// `projects` lists the pages that prove each skill, so the site can link skill
// to proof. Only list a skill here if one of those projects really uses it;
// everything else goes in `alsoStudied`.
export type Skill = { name: string; projects: string[] };
const iot = 'iot-fingerprinting', exporter = 'ai-chat-exporter', dsa = 'dsa-library', passcheck = 'password-validator', tkgc = 'tkgc-review', streaming = 'video-streaming';
export const skills: { group: string; items: Skill[] }[] = [
  {
    group: 'Languages',
    items: [
      { name: 'Python', projects: [iot] },
      { name: 'JavaScript', projects: [exporter] },
      { name: 'C++', projects: [dsa] },
      { name: 'HTML and CSS', projects: [passcheck] },
    ],
  },
  {
    group: 'ML and data libraries',
    items: [
      { name: 'PyTorch', projects: [iot] },
      { name: 'scikit-learn', projects: [iot] },
      { name: 'NumPy', projects: [iot] },
      { name: 'pandas', projects: [iot] },
      { name: 'Streamlit', projects: [iot] },
    ],
  },
  {
    group: 'Machine learning',
    items: [
      { name: 'Classification', projects: [iot] },
      { name: 'Feature engineering', projects: [iot] },
      { name: 'Anomaly detection', projects: [iot] },
      { name: 'Autoencoders (VAE)', projects: [iot] },
      { name: 'Reinforcement learning', projects: [streaming] },
      { name: 'Knowledge graphs', projects: [tkgc] },
    ],
  },
  {
    group: 'Web and tools',
    items: [
      { name: 'Browser extensions', projects: [exporter] },
      { name: 'Node.js', projects: [exporter] },
      { name: 'GitHub Actions', projects: [exporter] },
      { name: 'Git and GitHub', projects: [exporter] },
    ],
  },
];
export const alsoStudied = ['Java', 'C', 'SQL', 'React', 'Generative AI'];
// Short project names for the small tags beside each skill.
export const shortNames: Record<string, string> = {
  [iot]: 'Smart-home', [exporter]: 'Exporter', [dsa]: 'DSA', [passcheck]: 'Passcheck', [tkgc]: 'Review', [streaming]: 'Streaming',
};

export const certifications = [
  {
    name: 'Oracle Cloud Infrastructure 2025 Certified Generative AI Professional',
    issuer: 'Oracle University',
    date: 'July 2026',
    credentialId: '103494025OCI25GAIOCP',
    covers: 'The exam covers how large language models work, building applications with Oracle\'s generative AI service, and agents that answer from your own documents (RAG).',
    url: 'https://catalog-education.oracle.com/apex/f?p=1010:2:111848949928720::::P2_AUTHCODE,P2_AUTH_KEY,P2_ARG_INVALID_CNT:dX286627Dn26L,gTDWM286555YRlc4544MmXX,0',
  },
];

// The "Right now" panel. Update it every month or so, date included.
export const now = {
  updated: '2026-12-24',
  items: [
    { what: 'Studying', detail: 'Machine Learning and Reinforcement Learning, third year at VIT Vellore' },
    { what: 'Building', detail: 'LinkFuse, which joins two internet connections into one. It works in simulation so far, not on a real network yet.', href: 'https://github.com/YashLohiya11/linkfuse' },
    { what: 'Maintaining', detail: 'AI Chat Exporter on Firefox, now at v1.3.1' },
    { what: 'Looking for', detail: 'An ML or software internship, any month' },
  ] as { what: string; detail: string; href?: string }[],
};

// The site is one long page. The header links follow its sections.
export const nav = [
  { href: '/#work', label: 'Work' },
  { href: '/#about', label: 'About' },
  { href: '/#resume', label: 'Resume' },
];

// The 30-second brief: one screen for a recruiter who won't read the whole
// page, and the page that prints. About 120 words, which is 30 seconds of reading.
export const brief = {
  intro: 'Computer Science student who trains and tests machine learning models, and publishes a Firefox extension people use.',
  available: 'Open to ML and software internships, any month. Can relocate or work remotely.',
  // Featured projects, in the site's order.
  projects: {
    [streaming]: 'Learned by trial and error. Beat the common speed-based method on 19 of 22 connections it had never seen.',
    [iot]: 'Names five devices from packet timing alone, right 99.3% of the time. Caught one of two it had never seen.',
    [exporter]: 'Firefox extension. Saves Claude, ChatGPT and Gemini chats as PDF, Word, ZIP or Markdown. 26 daily users.',
    [tkgc]: 'Review paper with a team, still a draft.',
  } as Record<string, string>,
  skills: ['Python', 'PyTorch', 'scikit-learn', 'pandas', 'JavaScript', 'Node.js', 'C++', 'Git'],
};

// Visitor counter (optional, free, no cookies). Create an account at
// goatcounter.com, then put your code here: 'yash' for yash.goatcounter.com.
// Empty means no counter is loaded.
export const goatcounter = '';

import portraitImg from '../assets/ainesh-portrait.jpg';

export const PROFILE = {
  name: 'Ainesh Joel Hamilton',
  firstName: 'AINESH',
  lastName: 'HAMILTON',
  heroHeading: 'AINESH\nHAMILTON',
  handle: '@Bloxi17',
  email: 'hamiltonjoel848@gmail.com',
  githubUrl: 'https://github.com/Bloxi17',
  location: 'Chhindwara, India',
  roleLabel: 'Developer + Designer',
  portraitSrc: portraitImg,
  portraitAlt: 'Outdoor portrait of Ainesh Joel Hamilton in patterned sweater under clear sky',
  bio: 'Full-stack web developer and visual designer building crisp React interfaces, kinetic GSAP motion, and fast production software.',
  aboutStatement:
    'I bridge clean code architecture with bold editorial craft. From interactive React builds and motion systems in Antigravity and GSAP to visual compositions in Photoshop and Canva, every screen is engineered to feel fast, tactile, and deliberate.',
};

export const MARQUEE_ROWS = {
  row1: [
    { id: 'antigravity', name: 'Antigravity', category: 'Agentic IDE', src: './images/tools/antigravity.svg' },
    { id: 'photoshop', name: 'Photoshop', category: 'Raster Retouch', src: './images/tools/photoshop.svg' },
    { id: 'canva', name: 'Canva', category: 'Layout Studio', src: './images/tools/canva.svg' },
    { id: 'claude', name: 'Claude', category: 'Reasoning AI', src: './images/tools/claude.svg' },
  ],
  row2: [
    { id: 'react', name: 'React', category: 'UI Runtime', src: './images/tools/react.svg' },
    { id: 'gsap', name: 'GSAP', category: 'Choreography', src: './images/tools/gsap.svg' },
    { id: 'figma', name: 'Figma', category: 'Interface CAD', src: './images/tools/figma.svg' },
    { id: 'tailwind', name: 'Tailwind CSS', category: 'Styling Engine', src: './images/tools/tailwind.svg' },
  ],
  row3: [
    { id: 'threejs', name: 'Three.js', category: 'WebGL 3D', src: './images/tools/threejs.svg' },
    { id: 'nodejs', name: 'Node.js', category: 'Server Core', src: './images/tools/nodejs.svg' },
    { id: 'sqlite', name: 'SQLite', category: 'Data Layer', src: './images/tools/sqlite.svg' },
    { id: 'git', name: 'Git + Pages', category: 'Ship Workflow', src: './images/tools/git.svg' },
  ],
};

export const SERVICES = [
  {
    num: '01',
    title: 'Full-Stack Web Engineering',
    description:
      'End-to-end production platforms with clean routing, relational SQLite persistence, and responsive performance across desktop and mobile.',
    tools: 'React · Node.js · Express · SQLite',
  },
  {
    num: '02',
    title: 'React & Interface Architecture',
    description:
      'Modular component systems structured around editorial type scales, accessible semantics, and maintainable state boundaries.',
    tools: 'React · Vite · Tailwind CSS · Figma',
  },
  {
    num: '03',
    title: 'Motion & Scroll Choreography',
    description:
      'Purposeful ScrollTrigger scrubbing, magnetic cursor physics, and hardware-accelerated transitions built with strict reduced-motion respect.',
    tools: 'GSAP · ScrollTrigger · Three.js',
  },
  {
    num: '04',
    title: 'Visual & Brand Design',
    description:
      'High-impact visual assets, retouched photography, launch decks, and cohesive editorial color systems crafted for digital brands.',
    tools: 'Adobe Photoshop · Canva · Figma',
  },
  {
    num: '05',
    title: 'AI-Accelerated Prototyping',
    description:
      'Rapid iteration from concept to live deployment using agentic workflows, structured audits, and real-browser verification.',
    tools: 'Antigravity · Claude · Git',
  },
];

export const FEATURED_PROJECT = {
  number: '01',
  title: 'First Step Sr. Sec. School',
  category: 'Full-Stack Institutional Web Platform + Custom CMS',
  year: '2026',
  liveUrl: 'https://firststepschool-kbp6.onrender.com',
  summary:
    'Complete school web platform and administrative CMS designed and engineered for a 34-year CBSE institution in Chhindwara, uniting admissions workflows, live circulars, academic wings, and campus tours.',
  stack: ['React', 'Node.js', 'SQLite', 'GSAP', 'Photoshop'],
  images: {
    primary: {
      src: './images/project/firststep-hero.jpg',
      alt: 'First Step Sr. Sec. School hero landing view and navigation bar',
      label: 'Hero + Live Navigation',
    },
    topSecondary: {
      src: './images/project/firststep-academics.jpg',
      alt: 'First Step Sr. Sec. School academic journey and circular interface',
      label: 'Academic Structure',
    },
    bottomSecondary: {
      src: './images/project/firststep-campus.jpg',
      alt: 'First Step Sr. Sec. School campus infrastructure and laboratories view',
      label: 'Campus & Infrastructure',
    },
  },
};

export const PROJECTS = [
  FEATURED_PROJECT,
  {
    number: '02',
    title: 'KISSA SORA',
    category: '3D Brew Telemetry Lab + Interactive Kyoto Roastery',
    year: '2026',
    liveUrl: './cafe-kissa/',
    summary:
      'Editorial Kyoto craft cafe & Uji matcha lab featuring a procedural Three.js fluted ceramic dripper, Lenis + GSAP scroll-pop choreography, real-time brew physics dial-in simulator, thermal order slip drawer, and synthesized Web Audio feedback.',
    stack: ['React', 'Three.js', 'GSAP', 'Lenis', 'Tailwind CSS', 'Web Audio'],
    images: {
      primary: {
        src: './images/project/kissa-hero.jpg',
        alt: 'KISSA SORA Japanese Washi scroll hero with WebGL 3D curl and live Sumi-e Enso brushwork',
        label: 'Japanese Scroll + Enso Hero',
      },
      topSecondary: {
        src: './images/project/kissa-brewlab.jpg',
        alt: 'KISSA SORA live brew physics dial-in bench and sensory radar',
        label: 'Live Brew Physics Lab',
      },
      bottomSecondary: {
        src: './images/project/kissa-menu.jpg',
        alt: 'KISSA SORA tasting menu and Kyoto craft bento grid',
        label: 'Tasting Menu + Bento',
      },
    },
  },
];

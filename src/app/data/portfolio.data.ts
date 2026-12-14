export interface ProjectFeedbackComment {
  id: string;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface CaseStudy {
  id: string;
  tag: string;
  category: 'Enterprise' | 'Travel' | 'Marketplace' | '3D PropTech';
  year: string;
  title: string;
  description: string;
  highlights: string[];
  accentLabel: string;
  details: string[];
  desktopUrl: string;
  previewUrl: string;
  desktopImage: string;
}

export interface ServiceVertical {
  id: string;
  index: string;
  icon: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
}

export interface TechGroup {
  id: string;
  title: string;
  badge: string;
  items: { name: string; role: string; icon: string }[];
}

export interface ProcessStep {
  index: string;
  label: string;
  description: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'corezan',
    tag: 'ENTERPRISE SYSTEMS',
    category: 'Enterprise',
    year: '2025',
    title: 'Corezan Technology',
    description:
      'A corporate website concept for a software engineering company, with service pages, a company profile, and a career portal.',
    highlights: [
      'Corporate Service Pages',
      'Integrated Career Portal',
      'Company Insights & Contact Workflows',
    ],
    accentLabel: 'Demo Preview',
    details: ['Service pages', 'Company profile', 'Career portal'],
    desktopUrl: 'corezantech.com',
    previewUrl: 'https://corezantech.com/',
    desktopImage: 'assets/projects/creazentech-desktop.jpg',
  },
  {
    id: 'sta-holidays',
    tag: 'TRAVEL TECH',
    category: 'Travel',
    year: '2025',
    title: 'STA Holidays',
    description:
      'A travel-booking concept for flights, trains, cabs, hotels, and cruises, with a focus on flight search and booking.',
    highlights: [
      'Flight search and booking',
      'Travel information',
      'Search across transport types',
    ],
    accentLabel: 'Demo Preview',
    details: ['Flights', 'Trains and cabs', 'Hotels and cruises'],
    desktopUrl: 'staholidays.com',
    previewUrl: 'https://staholidays.com/',
    desktopImage: 'assets/projects/simholidays-desktop.jpg',
  },
  {
    id: 'coretamil',
    tag: 'COMMERCE & LOCAL',
    category: 'Marketplace',
    year: '2024',
    title: 'CoreTamil',
    description:
      'A regional services and marketplace concept covering travel, food, classifieds, jobs, home services, and business listings.',
    highlights: [
      'Unified Local Services & Marketplace',
      'Food & Travel Bookings',
      'Job Recruitment & Business Directory',
    ],
    accentLabel: 'Demo Preview',
    details: ['Local services', 'Classifieds and jobs', 'Travel and food'],
    desktopUrl: 'coretamil.com',
    previewUrl: 'https://coretamil.com/',
    desktopImage: 'assets/projects/ezonetamil-desktop.jpg',
  },
  {
    id: 'ss-bilal',
    tag: '3D PROPTECH',
    category: '3D PropTech',
    year: '2025',
    title: 'S.S. Bilal Builders & Developers',
    description:
      'A real estate website concept with property pages, 3D walkthrough visuals, and a site-visit inquiry flow.',
    highlights: [
      '3D property walkthrough',
      'Residential and commercial projects',
      'Site-visit inquiry',
    ],
    accentLabel: 'Demo Preview',
    details: ['Property pages', '3D walkthrough', 'Site-visit inquiry'],
    desktopUrl: 'ssbilalbuilders.com',
    previewUrl: 'https://ssbilalbuilders.com/',
    desktopImage: 'assets/projects/ssbuilders-desktop.jpg',
  },
];

export const SERVICE_VERTICALS: ServiceVertical[] = [
  {
    id: 'fullstack',
    index: '01',
    icon: 'code_blocks',
    title: 'Full-Stack Engineering',
    subtitle: 'ARCHITECTURE & APIS',
    description:
      'Web applications and APIs built with Angular, TypeScript, Node.js, and PostgreSQL.',
    deliverables: ['Enterprise Web Apps', 'API Gateways', 'Real-Time Systems'],
  },
  {
    id: 'uiux',
    index: '02',
    icon: 'design_services',
    title: 'UI/UX & Brand Design',
    subtitle: 'DESIGN SYSTEMS',
    description: 'Interface design, design systems, and 3D prototypes for web products.',
    deliverables: ['Design Tokens', 'Figma Systems', 'Interactive 3D'],
  },
  {
    id: 'cloud',
    index: '03',
    icon: 'cloud_done',
    title: 'Cloud & DevOps',
    subtitle: 'INFRASTRUCTURE',
    description: 'Cloud setup and deployment using AWS, GCP, Docker, and Kubernetes.',
    deliverables: ['CI/CD pipelines', 'Containers', 'Cloud deployment'],
  },
  {
    id: 'qa',
    index: '04',
    icon: 'verified',
    title: 'QA & Test Automation',
    subtitle: 'RELIABILITY',
    description: 'Browser tests, unit tests, visual checks, and load tests for web applications.',
    deliverables: ['E2E Automation', 'Load & Stress', 'Security Audits'],
  },
  {
    id: 'marketing',
    index: '05',
    icon: 'trending_up',
    title: 'Digital Marketing & Growth',
    subtitle: 'ACQUISITION',
    description: 'Technical SEO, analytics, and conversion reviews for web products.',
    deliverables: ['Technical SEO', 'Conversion CRO', 'Analytics Telemetry'],
  },
  {
    id: 'content',
    index: '06',
    icon: 'movie_edit',
    title: 'Content Creation',
    subtitle: 'STORYTELLING',
    description: 'Product videos, 3D animation, technical writing, and brand copy.',
    deliverables: ['3D Motion Reels', 'Product Films', 'Brand Copy'],
  },
];

export const TECH_GROUPS: TechGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend & 3D',
    badge: 'FRONT END',
    items: [
      { name: 'Angular', role: 'Web applications', icon: 'deployed_code' },
      { name: 'TypeScript', role: 'Application language', icon: 'code' },
      { name: 'Three.js / WebGL', role: '3D rendering', icon: 'view_in_ar' },
      { name: 'GSAP', role: 'Animation', icon: 'animation' },
      { name: 'Lenis', role: 'Smooth scrolling', icon: 'swap_vert' },
      { name: 'Tailwind CSS', role: 'CSS utilities', icon: 'palette' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Cloud',
    badge: 'BACK END',
    items: [
      { name: 'Node.js', role: 'Server runtime', icon: 'dns' },
      { name: 'NestJS', role: 'Server framework', icon: 'dns' },
      { name: 'PostgreSQL', role: 'Relational database', icon: 'database' },
      { name: 'AWS', role: 'Cloud services', icon: 'cloud_queue' },
      { name: 'Google Cloud', role: 'Cloud services', icon: 'cloud_queue' },
      { name: 'Docker', role: 'Containers', icon: 'hub' },
      { name: 'Kubernetes', role: 'Orchestration', icon: 'hub' },
    ],
  },
  {
    id: 'quality',
    title: 'QA, Data & Growth',
    badge: 'TESTING',
    items: [
      { name: 'Playwright', role: 'Browser testing', icon: 'rule' },
      { name: 'Vitest', role: 'Unit testing', icon: 'rule' },
      { name: 'OpenTelemetry', role: 'Application telemetry', icon: 'monitoring' },
      { name: 'Technical SEO', role: 'Search performance', icon: 'query_stats' },
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    label: 'Define the scope',
    description: 'Agree on the goals, audience, required features, and constraints.',
  },
  {
    index: '02',
    label: 'Design and build',
    description: 'Create the interface and implement the agreed features.',
  },
  {
    index: '03',
    label: 'Test and hand off',
    description: 'Review key flows and prepare the project for its next stage.',
  },
];

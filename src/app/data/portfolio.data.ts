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
  metrics: string[];
  desktopUrl: string;
  previewUrl: string;
  desktopImage: string;
  initialComments: ProjectFeedbackComment[];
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

export interface MetricItem {
  value: string;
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
      'Corezan Technology is a modern corporate web platform built for a software engineering company. It features dedicated service showcases, company profile sections, and an integrated career portal for talent acquisition—engineered for speed, scalability, and clean user navigation.',
    highlights: [
      'Corporate Service Pages',
      'Integrated Career Portal',
      'Company Insights & Contact Workflows',
    ],
    accentLabel: 'Demo Preview',
    metrics: ['Angular', 'React', 'Python'],
    desktopUrl: 'corezantech.com',
    previewUrl: 'https://corezantech.com/',
    desktopImage: 'assets/projects/creazentech-desktop.jpg',
    initialComments: [
      {
        id: 'corezan-1',
        author: 'Arjun Mehta',
        rating: 5,
        text: 'Clean enterprise architecture and super sharp dark-mode visual hierarchy on the service pages.',
        createdAt: '2025-11-14',
      },
      {
        id: 'corezan-2',
        author: 'Priya Nair',
        rating: 5,
        text: 'The integrated career portal flow feels fast and intuitive.',
        createdAt: '2025-11-28',
      },
    ],
  },
  {
    id: 'sta-holidays',
    tag: 'TRAVEL TECH',
    category: 'Travel',
    year: '2025',
    title: 'STA Holidays',
    description:
      'STA Holidays is a comprehensive travel booking platform supporting flights, trains, cabs, hotels, and cruises. With a primary focus on streamlined flight reservations and user-friendly multi-modal options, we engineered an AI-assisted booking workflow that reduces booking time and delivers real-time airport updates and travel alerts.',
    highlights: [
      'AI-Assisted Fast Flight Booking',
      'Real-Time Airport Updates & Alerts',
      'Multi-Modal Travel (Trains, Cabs, Hotels & Cruises)',
    ],
    accentLabel: 'Demo Preview',
    metrics: ['AI Booking Engine', 'Real-Time Airport Feed', 'Multi-Modal Travel UI'],
    desktopUrl: 'staholidays.com',
    previewUrl: 'https://staholidays.com/',
    desktopImage: 'assets/projects/simholidays-desktop.jpg',
    initialComments: [
      {
        id: 'sta-1',
        author: 'Vikram Rao',
        rating: 5,
        text: 'Multi-modal search across flights, trains, and hotels is laid out with impressive clarity.',
        createdAt: '2025-11-19',
      },
    ],
  },
  {
    id: 'coretamil',
    tag: 'COMMERCE & LOCAL',
    category: 'Marketplace',
    year: '2024',
    title: 'CoreTamil',
    description:
      'CoreTamil is an all-in-one regional service and marketplace platform designed for everyday accessibility. It brings together travel bookings, food ordering, buy-and-sell product listings, home services, job recruitment, business marketing, and software solutions inside a single easy-to-use digital hub.',
    highlights: [
      'Unified Local Services & Marketplace',
      'Food & Travel Bookings',
      'Job Recruitment & Business Directory',
    ],
    accentLabel: 'Demo Preview',
    metrics: ['Multi-Service Marketplace', 'Classifieds & Jobs', 'Unified Web Portal'],
    desktopUrl: 'coretamil.com',
    previewUrl: 'https://coretamil.com/',
    desktopImage: 'assets/projects/ezonetamil-desktop.jpg',
    initialComments: [
      {
        id: 'coretamil-1',
        author: 'Karthik Sundaram',
        rating: 5,
        text: 'Great regional super-app structure—bringing local services, jobs, and classifieds into one clean hub.',
        createdAt: '2025-10-22',
      },
      {
        id: 'coretamil-2',
        author: 'Divya Krishnan',
        rating: 4,
        text: 'Very approachable category grid and quick navigation.',
        createdAt: '2025-11-03',
      },
    ],
  },
  {
    id: 'ss-bilal',
    tag: '3D PROPTECH',
    category: '3D PropTech',
    year: '2025',
    title: 'S.S. Bilal Builders & Developers',
    description:
      'A bespoke 3D real estate and construction showcase website created for S.S. Bilal Builders & Developers. Built to elevate property presentation, it combines interactive 3D walkthrough visuals, architectural project highlights, and direct client inquiry workflows.',
    highlights: [
      'Interactive 3D Architectural Walkthrough',
      'Residential & Commercial Showcase',
      'Direct Site-Visit Inquiry',
    ],
    accentLabel: 'Demo Preview',
    metrics: ['Angular', 'Three.js / 3D Walkthrough', 'GSAP ScrollTrigger'],
    desktopUrl: 'ssbilalbuilders.com',
    previewUrl: 'https://ssbilalbuilders.com/',
    desktopImage: 'assets/projects/ssbuilders-desktop.jpg',
    initialComments: [
      {
        id: 'ss-1',
        author: 'Rohan Desai',
        rating: 5,
        text: 'The 3D walkthrough aesthetic and gold-on-obsidian contrast give the properties a true flagship feel.',
        createdAt: '2025-12-01',
      },
    ],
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
      'Production-hardened web platforms, distributed microservices, and reactive frontends built with Angular, TypeScript, Node.js, and PostgreSQL.',
    deliverables: ['Enterprise Web Apps', 'API Gateways', 'Real-Time Systems'],
  },
  {
    id: 'uiux',
    index: '02',
    icon: 'design_services',
    title: 'UI/UX & Brand Design',
    subtitle: 'DESIGN SYSTEMS',
    description:
      'Precision design systems, tactile dark-mode interfaces, interactive 3D prototyping, and cohesive brand identities built for conversion.',
    deliverables: ['Design Tokens', 'Figma Systems', 'Interactive 3D'],
  },
  {
    id: 'cloud',
    index: '03',
    icon: 'cloud_done',
    title: 'Cloud & DevOps',
    subtitle: 'INFRASTRUCTURE',
    description:
      'Zero-downtime Kubernetes orchestration, Terraform IaC, edge CDN tuning, and observability pipelines across AWS and GCP.',
    deliverables: ['CI/CD Pipelines', 'Kubernetes & Docker', 'SOC2 Hardening'],
  },
  {
    id: 'qa',
    index: '04',
    icon: 'verified',
    title: 'QA & Test Automation',
    subtitle: 'RELIABILITY',
    description:
      'End-to-end Playwright & Vitest suites, visual regression gates, and k6 load testing to guarantee deterministic releases.',
    deliverables: ['E2E Automation', 'Load & Stress', 'Security Audits'],
  },
  {
    id: 'marketing',
    index: '05',
    icon: 'trending_up',
    title: 'Digital Marketing & Growth',
    subtitle: 'ACQUISITION',
    description:
      'Technical SEO, Core Web Vitals optimization, attribution modeling, and performance campaigns engineered for measurable ROI.',
    deliverables: ['Technical SEO', 'Conversion CRO', 'Analytics Telemetry'],
  },
  {
    id: 'content',
    index: '06',
    icon: 'movie_edit',
    title: 'Content Creation',
    subtitle: 'STORYTELLING',
    description:
      'High-impact product launch films, 3D motion graphics, technical documentation, and editorial brand storytelling.',
    deliverables: ['3D Motion Reels', 'Product Films', 'Brand Copy'],
  },
];

export const TECH_GROUPS: TechGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend & 3D',
    badge: 'CLIENT LAYER',
    items: [
      { name: 'Angular 22', role: 'Signals & SSR', icon: 'deployed_code' },
      { name: 'Three.js / WebGL', role: '60fps Shaders', icon: 'view_in_ar' },
      { name: 'GSAP & Lenis', role: 'Scroll Choreography', icon: 'animation' },
      { name: 'Tailwind CSS', role: 'Design Tokens', icon: 'palette' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & Cloud',
    badge: 'CORE INFRA',
    items: [
      { name: 'Node.js / NestJS', role: 'Distributed APIs', icon: 'dns' },
      { name: 'PostgreSQL', role: 'ACID & Vector', icon: 'database' },
      { name: 'AWS & GCP', role: 'Multi-Region', icon: 'cloud_queue' },
      { name: 'Docker & K8s', role: 'Zero-Downtime', icon: 'hub' },
    ],
  },
  {
    id: 'quality',
    title: 'QA, Data & Growth',
    badge: 'RELIABILITY',
    items: [
      { name: 'Playwright & Vitest', role: 'Automated E2E', icon: 'rule' },
      { name: 'OpenTelemetry', role: 'Full Observability', icon: 'monitoring' },
      { name: 'Technical SEO', role: 'Core Web Vitals', icon: 'query_stats' },
    ],
  },
];

export const STUDIO_METRICS: MetricItem[] = [
  {
    value: '100%',
    label: 'Custom Architecture',
    description: 'Bespoke codebases engineered from first principles—zero bloated templates.',
  },
  {
    value: 'E2E',
    label: 'End-to-End Delivery',
    description: 'Single-team accountability from brand strategy and 3D UX to cloud ops.',
  },
  {
    value: '6+',
    label: 'Multi-Domain Expertise',
    description: 'Travel, FinTech, PropTech, SaaS, Hyperlocal Commerce, and AI platforms.',
  },
  {
    value: 'ISO',
    label: 'Enterprise Security',
    description: 'OWASP-hardened pipelines, strict CSP, and audited cloud infrastructure.',
  },
];

export interface AdminNavItem {
  label: string;
  path: string;
  icon: string;
  group: string;
}

export interface PreviewProject {
  title: string;
  category: string;
  status: 'Published' | 'Draft';
  featured: boolean;
  updated: string;
  image: string;
}

export interface PreviewPost {
  title: string;
  category: string;
  status: 'Published' | 'Draft';
  updated: string;
  image: string;
}

export interface PreviewMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  time: string;
  unread: boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: 'space_dashboard', group: 'Workspace' },
  { label: 'Projects', path: '/admin/projects', icon: 'deployed_code', group: 'Workspace' },
  { label: 'Blog posts', path: '/admin/blogs', icon: 'article', group: 'Workspace' },
  { label: 'Categories', path: '/admin/categories', icon: 'category', group: 'Organize' },
  { label: 'Tags', path: '/admin/tags', icon: 'sell', group: 'Organize' },
  { label: 'Contact messages', path: '/admin/messages', icon: 'mail', group: 'Manage' },
  { label: 'Media library', path: '/admin/media', icon: 'perm_media', group: 'Manage' },
  { label: 'Website settings', path: '/admin/settings', icon: 'settings', group: 'Manage' },
];

export const PREVIEW_PROJECTS: PreviewProject[] = [
  {
    title: 'Corezan Technology',
    category: 'Enterprise systems',
    status: 'Published',
    featured: true,
    updated: 'Today',
    image: 'assets/projects/creazentech-desktop.jpg',
  },
  {
    title: 'STA Holidays',
    category: 'Travel tech',
    status: 'Published',
    featured: true,
    updated: 'Yesterday',
    image: 'assets/projects/simholidays-desktop.jpg',
  },
  {
    title: 'CoreTamil',
    category: 'Commerce & local',
    status: 'Draft',
    featured: false,
    updated: 'Jun 12, 2025',
    image: 'assets/projects/ezonetamil-desktop.jpg',
  },
  {
    title: 'S.S. Bilal Builders',
    category: '3D PropTech',
    status: 'Published',
    featured: false,
    updated: 'Jun 09, 2025',
    image: 'assets/projects/ssbuilders-desktop.jpg',
  },
];

export const PREVIEW_POSTS: PreviewPost[] = [
  {
    title: 'Designing digital experiences that feel effortless',
    category: 'Design',
    status: 'Published',
    updated: 'Jun 16, 2025',
    image: 'assets/projects/creazentech-desktop.jpg',
  },
  {
    title: 'A practical guide to building with Angular',
    category: 'Engineering',
    status: 'Draft',
    updated: 'Jun 13, 2025',
    image: 'assets/projects/ssbuilders-desktop.jpg',
  },
  {
    title: 'From idea to launch: our product process',
    category: 'Studio notes',
    status: 'Published',
    updated: 'Jun 08, 2025',
    image: 'assets/projects/simholidays-desktop.jpg',
  },
];

export const PREVIEW_MESSAGES: PreviewMessage[] = [
  {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    subject: 'New product website',
    message:
      'Hi, we are looking for a partner to help us design and build a new product website. Could we schedule a short introduction?',
    time: '10:42 am',
    unread: true,
  },
  {
    name: 'Maya Patel',
    email: 'maya@example.com',
    subject: 'Project inquiry',
    message: 'I would love to learn more about your process and availability for an upcoming project.',
    time: 'Yesterday',
    unread: true,
  },
  {
    name: 'Daniel Thomas',
    email: 'daniel@example.com',
    subject: 'Website redesign',
    message: 'Our team is planning a website refresh and would like to discuss a few ideas.',
    time: 'Jun 16',
    unread: false,
  },
];

export const PREVIEW_CATEGORIES = ['Design', 'Engineering', 'Studio notes'];
export const PREVIEW_TAGS = ['Angular', 'Product design', 'Case study', 'Behind the scenes'];

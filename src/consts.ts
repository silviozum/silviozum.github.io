export const SITE = {
  name: 'Silvio Freitas',
  role: 'Software Engineer · Full Stack',
  description:
    'Silvio Freitas — Software Engineer with 10+ years building scalable web platforms, APIs and microservices. Articles and book notes.',
  location: 'São Paulo, Brazil',
};

export const LINKS = [
  { label: 'GitHub', href: 'https://github.com/silviozum', icon: 'simple-icons:github' },
  { label: 'Email', href: 'mailto:silviozum@gmail.com', icon: 'lucide:mail' },
];

export const NAV = [
  { label: 'About', href: '/', icon: 'lucide:user' },
  { label: 'Books', href: '/books/', icon: 'lucide:library' },
  { label: 'Blog', href: '/blog/', icon: 'lucide:pen-line' },
  { label: 'Weekly', href: '/weekly/', icon: 'lucide:newspaper' },
];

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });

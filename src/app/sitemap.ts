import type { MetadataRoute } from 'next';

const BASE_URL = 'https://blood-donor-platform-2gef.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: Array<{ path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }> = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' },
    { path: '/find-donor', priority: 0.9, changeFrequency: 'daily' },
    { path: '/recipient/emergency-sos', priority: 0.9, changeFrequency: 'daily' },
    { path: '/blood-banks', priority: 0.8, changeFrequency: 'daily' },
    { path: '/blood-recognition', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/blood-compatibility', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/camps', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/community', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/eligibility', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/faq', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.5, changeFrequency: 'monthly' },
    { path: '/privacy', priority: 0.4, changeFrequency: 'monthly' },
    { path: '/terms', priority: 0.4, changeFrequency: 'monthly' },
  ];

  return routes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}

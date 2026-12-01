import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/donor/', '/recipient/dashboard', '/recipient/requests/'],
      },
    ],
    sitemap: 'https://blood-donor-platform-2gef.vercel.app/sitemap.xml',
  };
}

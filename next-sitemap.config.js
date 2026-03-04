/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://afternightid.com',
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  
  // Additional URLs to include
  additionalPaths: async (config) => {
    const urls = [
      {
        loc: '/',
        changefreq: 'daily',
        priority: 1.0,
        lastmod: new Date().toISOString(),
      },
      {
        loc: '/explore',
        changefreq: 'daily',
        priority: 0.9,
        lastmod: new Date().toISOString(),
      },
      {
        loc: '/explore-near-me',
        changefreq: 'weekly',
        priority: 0.8,
      },
      {
        loc: '/pricing',
        changefreq: 'monthly',
        priority: 0.7,
      },
      {
        loc: '/privacy',
        changefreq: 'monthly',
        priority: 0.3,
      },
      {
        loc: '/terms',
        changefreq: 'monthly',
        priority: 0.3,
      },
    ];
    
    return urls;
  },
  
  // Transform function for dynamic routes
  transform: async (config, url) => {
    return {
      loc: url, // => this will be exported as url
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date().toISOString(),
    };
  },
  
  // Exclude paths
  exclude: [
    '/api/**',
    '/admin/**',
    '/dashboard/**',
    '/payment/**',
    '/404',
    '/500',
    '/_next/**',
  ],
  
  // Generate robots.txt
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/dashboard/',
          '/payment/',
          '/_next/',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/payment/',
        ],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/payment/',
        ],
      },
    ],
    additionalSitemaps: [
      'https://afternightid.com/sitemap.xml',
    ],
  },
};

export default function robots() { return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }], sitemap: 'https://crackgate-cse.vercel.app/sitemap.xml' }; }

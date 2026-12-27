/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: { '/api/img/[id]/[n]': ['./data/img/**/*'], '/api/questions': ['./data/answers.enc', './data/expl.enc'], '/api/sheet': ['./data/sheets/**/*'], '/api/simg/[id]': ['./data/simg/**/*'] },
  async headers() {
    return [{ source: '/(.*)', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'X-Frame-Options', value: 'DENY' }] }];
  },
};
export default nextConfig;

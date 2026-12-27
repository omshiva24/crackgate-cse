import localFont from 'next/font/local';
import './globals.css';
import Nav from '@/components/Nav';

const anton = localFont({ src: './fonts/Anton.ttf', variable: '--font-anton', display: 'swap' });
const dm = localFont({ src: './fonts/DMSans.ttf', variable: '--font-dm', display: 'swap', weight: '100 1000' });
const mono = localFont({ src: './fonts/JetBrainsMono.ttf', variable: '--font-mono', display: 'swap' });

export const metadata = {
  metadataBase: new URL('https://crackgate-cse.vercel.app'),
  title: 'CrackGATE CSE · Every GATE CSE PYQ (2016–2026), subject-wise',
  description: 'Practise all 1,105 GATE CSE previous year questions from 2016 to 2026, exactly as asked, with official answers. ₹10 per subject for 4 days. By P Om Shiva (TechVibe24).',
  openGraph: { title: 'CrackGATE CSE · GATE CSE PYQs, subject-wise', description: 'All GATE CSE PYQs 2016–2026 with official answers. ₹10 per subject.', images: ['/og.png'], type: 'website' },
  icons: { icon: '/icon.png', apple: '/icon.png' },
  authors: [{ name: 'P Om Shiva' }],
};
export const viewport = { themeColor: '#0B1029', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${anton.variable} ${dm.variable} ${mono.variable}`}>
      <body><Nav />{children}</body>
    </html>
  );
}

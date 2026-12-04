import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Football Pantheon | Top 500',
  description: 'A minimal black-and-gold ranking of the top 500 football players from the 2009-10 era onward, based on stats, trophies, and documented impact.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

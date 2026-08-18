import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Northline Roofing & Exteriors | Instant Roof Cost Estimator',
  description: 'Get an instant, accurate cost estimate for your roofing replacement or repair project in Columbus, OH.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-brand-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}

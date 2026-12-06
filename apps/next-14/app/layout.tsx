import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Next.js 14.2.35 Baseline',
  description:
    'Baseline Next.js 14.2.35 and React 18.3.1 application demonstrating pre-Next.js 15/16 idioms.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand">
              Next.js 14.2.35 Baseline
            </Link>
            <nav className="nav-meta" aria-label="Primary">
              <span className="badge">next 14.2.35</span>
              <span className="badge badge-muted">react 18.3.1</span>
              <Link href="/">All topics</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}

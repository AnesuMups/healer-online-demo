import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Healer Online — Free Medical Advice & Membership',
  description:
    'Free medical advice and consultation online. Medical emergencies support. Join for Individual or Family membership. Renal, Prostate Cancer care.',
  openGraph: {
    title: 'Healer Online — Free Medical Advice & Membership',
    description:
      'Free medical advice and consultation online. Medical emergencies support. Join for Individual or Family membership.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
            <Link href="/" className="text-xl font-semibold text-healer-green">
              Healer Online
            </Link>
            <nav className="flex items-center gap-6">
              <Link href="/" className="text-stone-600 hover:text-healer-green">
                Home
              </Link>
              <Link href="/form" className="text-stone-600 hover:text-healer-green">
                Free Consultation
              </Link>
              <Link href="/join" className="btn-primary text-sm">
                Join
              </Link>
              <Link href="/admin" className="text-stone-600 hover:text-healer-green">
                Admin
              </Link>
              <Link href="/login" className="text-stone-600 hover:text-healer-green">
                Login
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-stone-200 bg-stone-100 py-8">
          <div className="mx-auto max-w-6xl px-4 text-center text-sm text-stone-600">
            Healer Online — Free medical advice &amp; membership. Contact:{' '}
            <a
              href={`mailto:${process.env.ADMIN_EMAIL || 'admin@healeronline.com'}`}
              className="text-healer-green underline"
            >
              {process.env.ADMIN_EMAIL || 'admin@healeronline.com'}
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}

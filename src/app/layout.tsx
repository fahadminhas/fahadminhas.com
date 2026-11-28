import type { Metadata } from 'next';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/source-serif-4/wght-italic.css';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import SiteHeader from '@/components/SiteHeader';

export const metadata: Metadata = {
  metadataBase: new URL('https://fahadminhas.com'),
  title: { default: 'Fahad Minhas', template: '%s — Fahad Minhas' },
  description:
    'Data engineer moving into machine learning and AI. Notes, projects and a daily log of what I am learning and building.',
  openGraph: { type: 'website', siteName: 'Fahad Minhas' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="frame">
          <SiteHeader />
          <main id="main">{children}</main>
          <footer className="site-footer">
            <span>© 2026 Fahad Minhas</span>
            <span className="footer-links">
              <a href="https://github.com/fahadminhas">GitHub</a>
              <a href="https://www.linkedin.com/in/fahadminhas/">LinkedIn</a>
            </span>
          </footer>
        </div>
      </body>
    </html>
  );
}

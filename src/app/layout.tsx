import './globals.css';
import { Metadata } from 'next';
import NavBar from '@/components/NavBar';
import AccessibilitySlider from '@/components/AccessibilitySlider';
import { AudienceProvider } from '@/components/AudienceContext';

export const metadata: Metadata = {
  title: 'AI.FM — Advancing Accessible AI Infrastructure',
  description: 'Portfolio showcasing accessible AI for Education, Enterprise Innovation, and Public Sector Knowledge Systems.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AudienceProvider>
          <AccessibilitySlider />
          <NavBar />
          <main style={{ paddingTop: '80px' }}>
            {children}
          </main>
        </AudienceProvider>
      </body>
    </html>
  );
}

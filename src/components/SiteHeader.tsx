'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/notes', label: 'Notes' },
  { href: '/projects', label: 'Projects' },
  { href: '/log', label: 'Log' },
  { href: '/now', label: 'Now' },
  { href: '/about', label: 'About' },
];

export default function SiteHeader() {
  const path = usePathname() || '/';
  return (
    <header className="site-header">
      <Link href="/" className="site-name">Fahad Minhas</Link>
      <nav className="site-nav" aria-label="Main">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? 'page' : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

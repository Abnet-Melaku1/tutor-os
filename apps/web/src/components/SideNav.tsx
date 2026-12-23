"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/study', icon: 'menu_book', label: 'The Study' },
  { href: '/knowledge', icon: 'hub', label: 'Knowledge Map' },
  { href: '/queue', icon: 'history', label: 'Review Queue' },
  { href: '/memory', icon: 'psychology', label: 'Memory Vault' },
];

export function SideNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="flex md:flex-col md:h-screen md:w-64 border-b md:border-b-0 md:border-r border-outline-variant bg-surface md:py-8 px-2 flex-shrink-0 sticky top-0 z-30"
    >
      <Link href="/" className="hidden md:block mb-12 px-2">
        <span className="font-headline-md text-headline-md text-primary">TutorOS</span>
      </Link>
      <div className="flex md:flex-col gap-2 py-2 pr-12 md:p-0">
        {LINKS.map(({ href, icon, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                active
                  ? 'text-primary font-bold bg-surface-container-high'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined" aria-hidden="true">{icon}</span>
              <span className="font-label-md text-label-md sr-only md:not-sr-only">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

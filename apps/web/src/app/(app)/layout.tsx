import React from 'react';
import { SideNav } from '@/components/SideNav';
import { ThemeToggle } from '@/components/theme-toggle';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col md:flex-row antialiased">
      <SideNav />
      <main className="flex-grow min-h-screen flex flex-col relative">
        <div className="absolute top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        {children}
      </main>
    </div>
  );
}

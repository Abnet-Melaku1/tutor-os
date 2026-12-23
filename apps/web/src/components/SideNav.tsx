"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SideNav() {
  const pathname = usePathname();

  const getLinkClass = (path: string) => {
    const isActive = pathname === path || (path !== '/' && pathname.startsWith(`${path}/`));
    if (isActive) {
      return "flex items-center gap-3 px-4 py-3 text-primary font-bold border-r-2 border-primary bg-surface-container-high rounded-l-lg opacity-80 transition-opacity";
    }
    return "flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors";
  };

  return (
    <nav className="hidden md:flex flex-col h-screen w-64 border-r border-outline-variant bg-surface py-8 px-2 flex-shrink-0 sticky top-0">
      <div className="mb-12 px-2">
        <h1 className="font-headline-md text-headline-md text-primary">TutorOS</h1>
        <p className="font-label-md text-label-md text-on-surface-variant mt-1">The Evening Study</p>
      </div>
      
      <Link href="/study" className="w-full text-left bg-surface-container-high hover:bg-surface-bright transition-colors rounded-lg px-4 py-3 mb-8 flex items-center gap-3 border border-outline-variant group block">
        <span className="material-symbols-outlined text-primary group-hover:scale-110 transition-transform">add</span>
        <span className="font-label-md text-label-md text-primary">New Inquiry</span>
      </Link>
      
      <div className="flex flex-col gap-2 flex-grow">
        <Link className={getLinkClass('/study')} href="/study">
          <span className="material-symbols-outlined">menu_book</span>
          <span className="font-label-md text-label-md">The Study</span>
        </Link>
        
        <Link className={getLinkClass('/knowledge')} href="/knowledge">
          <span className="material-symbols-outlined">hub</span>
          <span className="font-label-md text-label-md">Knowledge Map</span>
        </Link>
        
        <Link className={getLinkClass('/queue')} href="/queue">
          <span className="material-symbols-outlined">history</span>
          <span className="font-label-md text-label-md">Review Queue</span>
        </Link>
        
        <Link className={getLinkClass('/memory')} href="/memory">
          <span className="material-symbols-outlined">psychology</span>
          <span className="font-label-md text-label-md">Memory Vault</span>
        </Link>
      </div>
      
      <div className="mt-8 border-t border-outline-variant pt-4 flex flex-col gap-2">
        <button className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-on-surface transition-colors">
          <span className="material-symbols-outlined text-[20px]">settings</span>
          <span className="font-label-md text-label-md">Settings</span>
        </button>
        <button className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-on-surface transition-colors">
          <span className="material-symbols-outlined text-[20px]">archive</span>
          <span className="font-label-md text-label-md">Archive</span>
        </button>
      </div>
      
      <div className="mt-6 px-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold font-label-md">
          S
        </div>
      </div>
    </nav>
  );
}

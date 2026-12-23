"use client";

import React, { useEffect, useState } from 'react';

const LEARNER_ID = 'c7460613-392e-48d6-8cc3-0deb1ae3e933';

type Profile = {
  pedagogicalPreferences?: string[];
  currentFocus?: string;
};

type MemoryItem = {
  id: string;
  concept: { name: string };
};

type VaultData = {
  profile: Profile | null;
  misconceptions: (MemoryItem & { description: string })[];
  states: (MemoryItem & { mastery: string })[];
};

export default function MemoryPage() {
  const [data, setData] = useState<VaultData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:3001/knowledge/memory/${LEARNER_ID}`)
      .then(res => res.json())
      .then(d => {
        setData(d);
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  const mastered = data?.states.filter(s => s.mastery === 'MASTERED') || [];
  const fading = data?.states.filter(s => s.mastery === 'FADING') || [];
  const misconceptions = data?.misconceptions || [];
  const profile = data?.profile;

  return (
    <div className="flex-1 min-h-screen relative bg-background">
      <div className="max-w-5xl mx-auto px-8 md:px-20 py-20">
        
        <header className="mb-20 text-center md:text-left">
          <h2 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-2 tracking-tight">The Memory Vault</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant italic font-tutor-voice">&quot;What I recall of our intellectual pursuits thus far...&quot;</p>
        </header>
        
        {isLoading ? (
          <p className="text-on-surface-variant">Accessing memories...</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Mastery & Attrition Column */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              
              {/* Concepts Mastered */}
              <section className="bg-surface-container rounded-xl border border-outline-variant p-8">
                <div className="flex items-center gap-3 mb-12 border-b border-outline-variant pb-3">
                  <span className="material-symbols-outlined text-secondary">verified</span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">Concepts Mastered</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {mastered.map(item => (
                    <div key={item.id} className="relative group flex items-center bg-secondary/10 border border-secondary/30 rounded px-6 py-3 cursor-pointer hover:bg-secondary/20 transition-colors">
                      <span className="font-label-md text-label-md text-secondary-fixed">{item.concept.name}</span>
                      <span className="material-symbols-outlined text-secondary-fixed ml-2 text-[16px] opacity-0 group-hover:opacity-100 transition-opacity">edit</span>
                    </div>
                  ))}
                  <div className="relative group flex items-center bg-secondary/10 border border-secondary/30 rounded px-6 py-3 cursor-pointer border-dashed hover:bg-secondary/20 transition-colors">
                    <span className="material-symbols-outlined text-secondary-fixed text-[18px] mr-1">add</span>
                    <span className="font-label-md text-label-md text-secondary-fixed">Add Note</span>
                  </div>
                </div>
              </section>
              
              {/* Ideas Fading */}
              <section className="bg-surface-container rounded-xl border border-outline-variant p-8">
                <div className="flex items-center gap-3 mb-12 border-b border-outline-variant pb-3">
                  <span className="material-symbols-outlined text-error">water_drop</span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">Ideas Fading</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {fading.map(item => (
                    <div key={item.id} className="relative group flex items-center bg-error/10 border border-error/30 rounded px-6 py-3 cursor-pointer hover:bg-error/20 transition-colors">
                      <span className="font-label-md text-label-md text-error-container">{item.concept.name}</span>
                      <span className="material-symbols-outlined text-error-container ml-2 text-[16px] opacity-0 group-hover:opacity-100 transition-opacity">edit</span>
                    </div>
                  ))}
                </div>
              </section>
              
              {/* Tracked Misconceptions */}
              <section className="bg-surface-container rounded-xl border border-outline-variant p-8">
                <div className="flex items-center gap-3 mb-12 border-b border-outline-variant pb-3">
                  <span className="material-symbols-outlined text-error">flag</span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">Tracked Misconceptions</h3>
                </div>
                <ul className="space-y-4">
                  {misconceptions.map(m => (
                    <li key={m.id} className="group flex justify-between items-start bg-surface-container-high p-6 rounded-lg border border-outline-variant cursor-pointer hover:border-primary/50 transition-colors">
                      <div>
                        <p className="font-body-md text-body-md text-on-surface">{m.description}</p>
                        <p className="font-label-md text-label-md text-on-surface-variant mt-2 italic">Context: {m.concept.name}</p>
                      </div>
                      <span className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">edit</span>
                    </li>
                  ))}
                </ul>
              </section>
              
            </div>
            
            {/* Preferences Column */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <section className="bg-surface-container rounded-xl border border-outline-variant p-8 flex-grow h-full">
                <div className="flex items-center gap-3 mb-12 border-b border-outline-variant pb-3">
                  <span className="material-symbols-outlined text-primary">person_book</span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">Learner Profile</h3>
                </div>
                
                <div className="space-y-20">
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-3">Pedagogical Preferences</h4>
                    <ul className="space-y-3">
                      {profile?.pedagogicalPreferences?.map((pref, i) => (
                        <li key={i} className="flex justify-between items-center group cursor-pointer border-b border-outline-variant/30 pb-2">
                          <span className="font-body-md text-body-md text-on-surface">{pref}</span>
                          <span className="material-symbols-outlined text-on-surface-variant text-[18px] opacity-0 group-hover:opacity-100 transition-opacity">edit</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider mb-3">Current Focus</h4>
                    <div className="bg-background p-6 rounded-lg border border-outline-variant group cursor-pointer flex justify-between items-start hover:border-primary/50 transition-colors">
                      <p className="font-tutor-voice text-tutor-voice text-on-surface italic">&quot;{profile?.currentFocus || 'None'}&quot;</p>
                      <span className="material-symbols-outlined text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">edit</span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
            
          </div>
        )}
        
        {/* Footer Controls */}
        <div className="mt-20 pt-12 border-t border-outline-variant flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="font-label-md text-label-md text-on-surface-variant">The Vault ensures the tutor remains contextually aware of your unique journey.</p>
          <div className="flex gap-4 w-full md:w-auto">
            <button className="flex-1 md:flex-none px-8 py-3 border border-outline-variant text-on-surface rounded font-label-md text-label-md hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
              Reset History
            </button>
            <button className="flex-1 md:flex-none px-8 py-3 bg-primary-container text-on-primary-container rounded font-label-md text-label-md hover:brightness-110 transition-colors flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[18px]">download</span>
              Export Memory
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, DEMO_LEARNER_ID, errorText } from '@/lib/api';


type QueueItem = {
  id: string;
  mastery: string;
  confidence: number;
  dueAt: string;
  concept: {
    name: string;
    description: string;
  }
};

export default function QueuePage() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api<QueueItem[]>(`/knowledge/queue/${DEMO_LEARNER_ID}`)
      .then(setQueue)
      .catch(err => setError(errorText(err)))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-surface-dim">
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto w-full flex justify-center">
        {/* Center-aligned layout with wide margins for study sessions */}
        <div className="w-full max-w-4xl px-6 md:px-8 xl:px-20 py-12 md:py-20 flex flex-col h-full">
          
          {/* Page Header: Literary Voice */}
          <div className="mb-20 max-w-2xl mt-4">
            <h2 className="font-tutor-voice text-tutor-voice text-on-surface italic opacity-90 leading-relaxed">
              {isLoading || error ? 'Review Queue' : queue.length > 0
                ? `${queue.length} idea${queue.length > 1 ? 's are' : ' is'} about to slip — a few minutes brings ${queue.length > 1 ? 'them' : 'it'} back.`
                : `Your mind is sharp. No immediate review needed.`}
            </h2>
          </div>
          
          {/* Review Queue Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-20">
            {isLoading ? (
              <p className="text-on-surface-variant font-body-lg">Loading your queue...</p>
            ) : error ? (
              <p role="alert" className="text-error font-body-lg">{error}</p>
            ) : queue.map((item, i) => (
              <div key={item.id} className={`bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col relative group transition-colors hover:bg-surface-container-high ${i === 2 ? 'md:col-span-2 lg:col-span-1' : ''}`}>
                <div className="absolute top-6 right-6">
                  {/* Mastery Chip */}
                  <div className={`px-2 py-1 rounded border flex items-center gap-1 ${
                    item.mastery === 'FADING' 
                      ? 'bg-secondary-container/30 border-secondary/20 text-secondary' 
                      : 'bg-error-container/20 border-error/20 text-error'
                  }`}>
                    <span className={`block w-2 h-2 rounded-full ${item.mastery === 'FADING' ? 'bg-secondary' : 'bg-error'}`}></span>
                    <span className="font-label-md text-label-md" style={{ fontSize: "10px" }}>
                      {item.mastery === 'FADING' ? 'Fading' : 'Learning'}
                    </span>
                  </div>
                </div>
                
                <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2 mt-4">{item.concept.name}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-6 line-clamp-2">{item.concept.description}</p>
                
                <div className="mt-auto space-y-3 pt-4 border-t border-outline-variant">
                  <div className="flex justify-between items-center">
                    <span className="font-label-md text-label-md text-on-surface-variant opacity-70">Due</span>
                    <span className="font-body-sm text-body-sm text-on-surface">
                      {item.dueAt ? new Date(item.dueAt).toLocaleDateString() : 'Now'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-label-md text-label-md text-on-surface-variant opacity-70">Confidence</span>
                    <span className="font-body-sm text-body-sm text-on-surface">
                      {item.confidence > 0.8 ? 'High' : item.confidence > 0.4 ? 'Medium' : 'Low'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Footer Area */}
          <div className="mt-auto pt-12 border-t border-outline-variant flex flex-col md:flex-row items-center justify-between gap-6 pb-12">
            <p className="font-body-md text-body-md text-on-surface-variant opacity-80 text-center md:text-left">
              No pressure. We&apos;ll start when you&apos;re ready.
            </p>
            <Link href="/study" className="block px-8 py-4 rounded-lg bg-primary-container text-on-primary-container font-headline-sm text-headline-sm hover:bg-surface-tint transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface w-full md:w-auto text-center">
              Begin Session
            </Link>
          </div>
          
        </div>
      </div>
    </div>
  );
}

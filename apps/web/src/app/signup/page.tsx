"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignUpPage() {
  const router = useRouter();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/study');
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden font-body-md bg-background text-on-background">
      {/* Atmospheric Lighting */}
      <div className="absolute w-[600px] h-[600px] rounded-full top-[-100px] left-[-100px] pointer-events-none z-0 bg-[radial-gradient(circle,rgba(217,162,78,0.05)_0%,rgba(23,19,13,0)_70%)]"></div>
      <div className="absolute w-[800px] h-[800px] rounded-full bottom-[-200px] right-[-200px] pointer-events-none z-0 bg-[radial-gradient(circle,rgba(168,209,166,0.03)_0%,rgba(23,19,13,0)_70%)]"></div>
      
      <main className="w-full max-w-2xl px-6 relative z-10 flex flex-col items-center">
        {/* Header Section */}
        <div className="text-center mb-20 animate-[fadeInUp_1s_ease-out_forwards]">
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary mb-6 tracking-tight">
            Begin Your Journey
          </h1>
          <p className="font-tutor-voice text-tutor-voice text-on-surface-variant italic max-w-lg mx-auto">
            &quot;A patient mentor, a perfect memory. Let us begin.&quot;
          </p>
        </div>
        
        {/* Form Container */}
        <form onSubmit={handleSubmit} className="w-full space-y-12 animate-[fadeInUp_1s_ease-out_forwards] [animation-delay:0.2s] opacity-0 bg-surface-container-low p-20 rounded-xl border border-outline-variant shadow-lg">
          {/* Name Field */}
          <div className="space-y-2 group">
            <label className="block font-label-md text-label-md text-on-surface-variant group-focus-within:text-primary transition-colors duration-300" htmlFor="name">
              Your Name
            </label>
            <div className="relative">
              <input 
                className="w-full bg-background border border-outline-variant rounded-lg px-6 py-3 text-on-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-300 font-body-lg text-body-lg outline-none" 
                id="name" 
                name="name" 
                placeholder="How shall we address you?" 
                required 
                type="text"
              />
            </div>
          </div>
          
          {/* Mastery Field (Long Form) */}
          <div className="space-y-2 group">
            <label className="block font-label-md text-label-md text-on-surface-variant group-focus-within:text-primary transition-colors duration-300" htmlFor="mastery">
              What are you seeking to master?
            </label>
            <div className="relative">
              <textarea 
                className="w-full bg-background border border-outline-variant rounded-lg px-6 py-3 text-on-surface focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-300 font-body-lg text-body-lg resize-none outline-none" 
                id="mastery" 
                name="mastery" 
                placeholder="Describe your intellectual pursuits, current studies, or the knowledge you wish to acquire..." 
                required 
                rows={4}
              ></textarea>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant/60 mt-1 text-right">
              Be as specific or as broad as you wish.
            </p>
          </div>
          
          {/* Submit Button */}
          <div className="pt-6 animate-[fadeInUp_1s_ease-out_forwards] [animation-delay:0.4s] flex justify-center">
            <button className="group relative px-20 py-3 bg-primary-container text-on-primary-container rounded-lg font-headline-sm text-headline-sm overflow-hidden hover:bg-primary transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background" type="submit">
              <span className="relative z-10 flex items-center justify-center gap-3">
                Enter the Study
                <span className="material-symbols-outlined transform group-hover:translate-x-1 transition-transform duration-300 text-[20px]">arrow_forward</span>
              </span>
              {/* Subtle shimmer effect on hover */}
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_1.5s_infinite] skew-x-12"></div>
            </button>
          </div>
        </form>
        
        {/* Aesthetic Footer Text */}
        <div className="mt-12 text-center animate-[fadeInUp_1s_ease-out_forwards] [animation-delay:0.6s] opacity-0 flex flex-col gap-4">
          <p className="font-label-md text-label-md text-outline">
            TUTOROS · THE EVENING STUDY
          </p>
          <p className="font-label-md text-label-md text-on-surface-variant">
            Already have an account? <Link href="/" className="text-primary hover:underline underline-offset-4">Return to study</Link>
          </p>
        </div>
      </main>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        @keyframes shimmer {
            100% {
                transform: translateX(100%);
            }
        }
      `}} />
    </div>
  );
}

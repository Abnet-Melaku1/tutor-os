import React from 'react';
import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-background">
      {/* Ambient Texture Background */}
      <div className="fixed inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-container/10 via-background to-background"></div>
      
      <main className="relative z-10 w-full max-w-md">
        {/* Sign In Card */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-8 shadow-2xl flex flex-col gap-12">
          
          {/* Header */}
          <div className="text-center space-y-3 pb-6 border-b border-outline-variant">
            <div className="flex justify-center mb-6">
              <span className="material-symbols-outlined text-primary-container text-4xl">auto_stories</span>
            </div>
            <h1 className="font-headline-md text-headline-md text-on-surface">Return to your study</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">Your evening study awaits.</p>
          </div>
          
          {/* Form */}
          <form className="space-y-6 flex flex-col gap-2">
            <div className="space-y-1">
              <label className="font-label-md text-label-md text-on-surface block" htmlFor="email">Email Address</label>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-4 py-3 text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-colors shadow-inner" 
                id="email" 
                name="email" 
                placeholder="scholar@tutoros.edu" 
                required 
                type="email"
              />
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="font-label-md text-label-md text-on-surface block" htmlFor="password">Password</label>
                <Link className="font-label-md text-label-md text-primary-container hover:text-primary transition-colors" href="/forgot-password">Forgot password?</Link>
              </div>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-md px-4 py-3 text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-colors shadow-inner" 
                id="password" 
                name="password" 
                placeholder="••••••••" 
                required 
                type="password"
              />
            </div>
            
            <Link 
              href="/study"
              className="w-full mt-3 bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md py-3 px-6 rounded-md transition-colors flex items-center justify-center gap-2 group"
            >
              Continue
              <span className="material-symbols-outlined text-xl group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </Link>
          </form>
          
          {/* Footer */}
          <div className="text-center pt-6 border-t border-outline-variant">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              New to TutorOS? 
              <Link className="text-primary-container hover:text-primary transition-colors ml-1 font-label-md text-label-md" href="/signup">Begin a new journey</Link>
            </p>
          </div>
          
        </div>
      </main>
    </div>
  );
}

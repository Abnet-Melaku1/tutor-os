"use client";

import React from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-background">
      <div className="fixed inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-container/10 via-background to-background"></div>
      
      <main className="relative z-10 w-full max-w-md">
        <div className="bg-surface-container border border-outline-variant rounded-xl p-8 shadow-2xl flex flex-col gap-12">
          
          <div className="text-center space-y-3 pb-6 border-b border-outline-variant">
            <h1 className="font-headline-md text-headline-md text-on-surface">Reset Password</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">We&apos;ll send you instructions to reset it.</p>
          </div>
          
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
            
            <Link 
              href="/"
              className="w-full mt-3 bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md py-3 px-6 rounded-md transition-colors flex items-center justify-center gap-2 group"
            >
              Send Reset Link
              <span className="material-symbols-outlined text-xl group-hover:translate-x-1 transition-transform">send</span>
            </Link>
          </form>
          
          <div className="text-center pt-6 border-t border-outline-variant">
            <Link className="text-primary-container hover:text-primary transition-colors font-label-md text-label-md" href="/">Back to Sign In</Link>
          </div>
          
        </div>
      </main>
    </div>
  );
}

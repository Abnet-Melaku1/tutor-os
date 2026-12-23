"use client";

import React, { useState, useEffect, useRef } from 'react';

const LEARNER_ID = 'c7460613-392e-48d6-8cc3-0deb1ae3e933';
const SESSION_ID = 'session-1234-5678-9012-345678901234';

interface Message {
  id: string;
  role: 'LEARNER' | 'TUTOR';
  content: string;
}

export default function StudyPage() {
  const [hintLevel, setHintLevel] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`http://localhost:3001/tutor/history/${SESSION_ID}`)
      .then(res => res.json())
      .then(data => {
        setMessages(data);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      })
      .catch(err => console.error("Failed to load history:", err));
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'LEARNER',
      content: input.trim()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

    try {
      const res = await fetch(`http://localhost:3001/tutor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: SESSION_ID,
          learnerId: LEARNER_ID,
          message: userMessage.content
        })
      });
      
      const data = await res.json();
      
      const tutorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'TUTOR',
        content: data.reply
      };
      
      setMessages(prev => [...prev, tutorMessage]);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* TopAppBar (Mobile & Desktop overrides) */}
      <header className="flex justify-between items-center w-full px-8 h-16 border-b border-outline-variant bg-surface sticky top-0 z-10 md:hidden">
        <h1 className="font-headline-sm text-headline-sm text-primary">TutorOS</h1>
        <button className="text-on-surface-variant"><span className="material-symbols-outlined">menu</span></button>
      </header>

      <header className="hidden md:flex justify-between items-center w-full px-20 h-20 border-b border-outline-variant bg-surface sticky top-0 z-10">
        <div className="flex gap-8 items-center h-full">
          <a className="h-full flex items-center text-primary border-b-2 border-primary pt-[2px] font-label-md text-label-md scale-95 transition-transform" href="#">Current Session</a>
          <a className="h-full flex items-center text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md" href="#">Marginalia</a>
        </div>
        <div className="flex gap-6 items-center">
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <span className="material-symbols-outlined">lightbulb</span>
          </button>
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <span className="material-symbols-outlined">notifications_paused</span>
          </button>
        </div>
      </header>

      {/* Session Content */}
      <div className="flex-1 overflow-y-auto p-8 md:p-20 max-w-4xl mx-auto w-full flex flex-col gap-12">
        {/* Memory Callout (Subtle, inline) */}
        <div className="flex items-start gap-4 p-4 bg-surface-container border border-outline-variant rounded-lg opacity-90 max-w-2xl">
          <span className="material-symbols-outlined text-primary mt-1" style={{ fontVariationSettings: "'FILL' 1" }}>history</span>
          <div>
            <p className="font-body-sm text-body-sm text-on-surface-variant italic mb-1">A note from our last meeting...</p>
            <p className="font-body-md text-body-md text-on-surface">Last week you struggled with isolating the variable before attempting to solve the quadratic equation. Keep that in mind as we approach this new problem.</p>
          </div>
        </div>

        {/* Conversation Flow */}
        <div className="flex flex-col gap-8">
          {messages.map((msg, index) => (
            <section key={msg.id || index} className={msg.role === 'TUTOR' ? "pl-6 border-l-2 border-outline-variant max-w-3xl" : "pl-6 max-w-3xl ml-auto"}>
              {msg.role === 'TUTOR' ? (
                <>
                  <h2 className="font-tutor-voice text-tutor-voice text-on-surface leading-relaxed italic mb-6">
                    {msg.content}
                  </h2>
                </>
              ) : (
                <div className="bg-surface-container-highest rounded-2xl p-6 text-on-surface">
                  {msg.content}
                </div>
              )}
            </section>
          ))}
          {isLoading && (
            <section className="pl-6 border-l-2 border-outline-variant max-w-3xl">
              <h2 className="font-tutor-voice text-tutor-voice text-on-surface leading-relaxed italic mb-6 animate-pulse">
                Thinking...
              </h2>
            </section>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Learner Input Area */}
        <section className="mt-auto pt-8">
          <div className="relative bg-surface-container border border-outline-variant rounded-xl focus-within:border-primary transition-colors duration-300">
            <textarea 
              className="w-full bg-transparent text-on-surface font-body-lg resize-none p-6 outline-none border-none placeholder:text-on-surface-variant/50 min-h-[160px]" 
              placeholder="Type your intuition here..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            ></textarea>
            <div className="flex justify-between items-center p-4 border-t border-outline-variant/50 bg-background/30 rounded-b-xl">
              <button className="text-on-surface-variant hover:text-on-surface text-sm font-body-sm underline underline-offset-4 decoration-outline-variant transition-colors">
                I don&apos;t get it — explain it differently
              </button>
              <button 
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-primary-container text-on-primary-container font-label-md text-label-md px-6 py-2 rounded-full hover:bg-surface-tint transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Share thought
                <span className="material-symbols-outlined text-sm">send</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

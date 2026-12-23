'use client';
import React, { useState } from 'react';
import { useChatStore } from '../../store/chat';
import { MessageBubble } from './MessageBubble';

export function ChatWindow() {
  const [input, setInput] = useState('');
  const { messages, addMessage, isTyping, setTyping } = useChatStore();

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: input,
      timestamp: new Date()
    };

    addMessage(userMessage);
    setInput('');
    setTyping(true);

    try {
      const res = await fetch('http://localhost:3001/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: 'default-session',
          learnerId: 'default-learner',
          message: input
        })
      });
      
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();
      
      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'tutor' as const,
        content: data.reply,
        timestamp: new Date()
      });
    } catch (err) {
      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'tutor' as const,
        content: 'Error: Could not connect to the Tutor API. Make sure the API is running on port 3001.',
        timestamp: new Date()
      });
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth scrolling-hide">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-on-surface-variant">
            <p className="font-tutor-voice text-tutor-voice italic text-center">
              &quot;Welcome back. Let&apos;s make sure that&apos;s solid before we move forward.&quot;
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
          </div>
        )}
        
        {isTyping && (
          <div className="flex justify-start mt-12 mb-6 fade-in">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-outline rounded-full animate-pulse" />
              <div className="w-2 h-2 bg-outline rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
              <div className="w-2 h-2 bg-outline rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="pt-6 mt-auto">
        <form onSubmit={handleSend} className="relative flex items-center shadow-lg">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            placeholder="Type your intuition here..."
            className="w-full bg-surface-container-lowest border border-outline-variant focus:border-primary focus:ring-0 rounded-lg p-6 font-body-lg text-on-surface placeholder:text-outline-variant transition-all duration-300 resize-none min-h-[100px]"
            rows={3}
          />
          <button 
            type="submit" 
            disabled={!input.trim()}
            className="absolute right-4 bottom-4 px-6 py-2 bg-primary hover:bg-primary-container disabled:bg-surface-container-high disabled:text-outline text-on-primary font-bold rounded-lg transition-colors flex items-center justify-center"
          >
            Share thought
          </button>
        </form>
        
        {/* Nudge / Hint area like in the mockup */}
        <div className="flex items-center gap-1 mt-3 text-outline hover:text-primary transition-colors cursor-pointer w-max">
          <span className="material-symbols-outlined text-[18px]">lightbulb</span>
          <span className="font-label-md text-label-md">Need a nudge?</span>
        </div>
      </div>
    </div>
  );
}

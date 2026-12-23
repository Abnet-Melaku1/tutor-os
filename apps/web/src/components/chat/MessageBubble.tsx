import React from 'react';
import { Message } from '../../store/chat';

export function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  
  if (isUser) {
    return (
      <div className="flex w-full mb-8 justify-end fade-in">
        <div className="max-w-[75%] paper-border bg-surface-container-low px-6 py-3 rounded-lg">
          <p className="font-body-lg text-body-lg text-on-surface whitespace-pre-wrap">
            {message.content}
          </p>
          <span className="text-xs text-outline mt-2 block text-right font-label-md uppercase tracking-widest">
            You
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full mb-12 justify-center fade-in">
      <div className="max-w-2xl text-center">
        <p className="font-tutor-voice text-tutor-voice text-on-surface-variant italic leading-relaxed">
          &quot;{message.content}&quot;
        </p>
      </div>
    </div>
  );
}

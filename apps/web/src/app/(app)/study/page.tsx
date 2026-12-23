"use client";

import { useEffect, useRef, useState } from 'react';
import { api, DEMO_LEARNER_ID, errorText } from '@/lib/api';

const SESSION_KEY = 'tutoros-session';

interface Message {
  id: string;
  role: 'LEARNER' | 'TUTOR';
  content: string;
}

interface Note {
  concept: string;
  description: string;
  seenAt: string;
  quote: string;
}

interface MemoryChange {
  concept: string;
  reason: string;
}

export default function StudyPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [note, setNote] = useState<Note | null>(null);
  const [changes, setChanges] = useState<MemoryChange[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sessionId = localStorage.getItem(SESSION_KEY);
    const noteQuery = sessionId ? `?sessionId=${sessionId}` : '';
    Promise.all([
      sessionId ? api<Message[]>(`/tutor/history/${sessionId}`) : [],
      api<{ note: Note | null }>(`/memory/${DEMO_LEARNER_ID}/note${noteQuery}`),
    ])
      .then(([history, found]) => {
        setMessages(history);
        setNote(found.note);
      })
      .catch((err) => setError(errorText(err)));
  }, []);

  useEffect(() => {
    if (messages.length > 0) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const startOver = async () => {
    localStorage.removeItem(SESSION_KEY);
    setMessages([]);
    setChanges([]);
    setError('');
    try {
      const found = await api<{ note: Note | null }>(`/memory/${DEMO_LEARNER_ID}/note`);
      setNote(found.note);
    } catch (err) {
      setError(errorText(err));
    }
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || isLoading) return;
    const id = crypto.randomUUID();
    setMessages((all) => [...all, { id, role: 'LEARNER', content }]);
    setInput('');
    setError('');
    setChanges([]);
    setIsLoading(true);

    try {
      let sessionId = localStorage.getItem(SESSION_KEY);
      if (!sessionId) {
        const session = await api<{ sessionId: string }>('/tutor/sessions', { learnerId: DEMO_LEARNER_ID });
        sessionId = session.sessionId;
        localStorage.setItem(SESSION_KEY, sessionId);
      }
      const answer = await api<{ reply: string; changes: MemoryChange[] }>('/tutor/chat', {
        sessionId,
        learnerId: DEMO_LEARNER_ID,
        message: content,
      });
      setMessages((all) => [...all, { id: `${id}-reply`, role: 'TUTOR', content: answer.reply }]);
      setChanges(answer.changes);
    } catch (err) {
      // The server saved nothing, so give the text back to try again
      setMessages((all) => all.filter((m) => m.id !== id));
      setInput(content);
      setError(errorText(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 pt-16 md:p-20 max-w-4xl mx-auto w-full flex flex-col gap-12">
      <div className="flex justify-between items-center">
        <h1 className="font-headline-sm text-headline-sm text-on-surface">The Study</h1>
        <button
          onClick={startOver}
          disabled={isLoading || messages.length === 0}
          className="font-label-md text-label-md text-primary border border-outline-variant rounded-lg px-4 py-2 hover:bg-surface-container-high transition-colors disabled:opacity-50"
        >
          New session
        </button>
      </div>

      {note && (
        <aside className="flex items-start gap-4 p-4 bg-surface-container border border-outline-variant rounded-lg max-w-2xl">
          <span className="material-symbols-outlined text-primary mt-1" aria-hidden="true">history</span>
          <div className="space-y-1">
            <p className="font-body-sm text-body-sm text-on-surface-variant italic">
              From {new Date(note.seenAt).toLocaleDateString()} · {note.concept}
            </p>
            <p className="font-body-md text-body-md text-on-surface">{note.description}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              I remember this because you wrote: &ldquo;{note.quote}&rdquo;
            </p>
          </div>
        </aside>
      )}

      <div className="flex flex-col gap-8" aria-live="polite">
        {messages.length === 0 && !isLoading && (
          <p className="font-tutor-voice text-tutor-voice text-on-surface-variant italic">
            What would you like to work on? The demo knows a little calculus.
          </p>
        )}
        {messages.map((msg) =>
          msg.role === 'TUTOR' ? (
            <p key={msg.id} className="pl-6 border-l-2 border-outline-variant max-w-3xl font-tutor-voice text-tutor-voice text-on-surface leading-relaxed italic whitespace-pre-wrap">
              {msg.content}
            </p>
          ) : (
            <p key={msg.id} className="ml-auto max-w-3xl bg-surface-container-highest rounded-2xl p-6 text-on-surface whitespace-pre-wrap">
              {msg.content}
            </p>
          ),
        )}
        {isLoading && (
          <p className="pl-6 border-l-2 border-outline-variant font-tutor-voice text-tutor-voice text-on-surface italic animate-pulse">
            Thinking...
          </p>
        )}
        {changes.length > 0 && (
          <ul className="pl-6 space-y-1 font-body-sm text-body-sm text-on-surface-variant">
            {changes.map((change, i) => (
              <li key={i}>Noted in memory: {change.concept} · {change.reason}</li>
            ))}
          </ul>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        className="mt-auto"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        {error && <p role="alert" className="mb-3 font-body-md text-body-md text-error">{error}</p>}
        <div className="bg-surface-container border border-outline-variant rounded-xl focus-within:border-primary transition-colors">
          <textarea
            aria-label="Your message"
            className="w-full bg-transparent text-on-surface font-body-lg resize-none p-6 outline-none placeholder:text-on-surface-variant/50 min-h-[120px]"
            placeholder="Type your intuition here..."
            maxLength={4000}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
          />
          <div className="flex flex-wrap gap-3 justify-between items-center p-4 border-t border-outline-variant/50">
            <button
              type="button"
              onClick={() => send("I don't get it. Can you explain it differently?")}
              disabled={isLoading || messages.length === 0}
              className="text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm underline underline-offset-4 disabled:opacity-50"
            >
              I don&apos;t get it, explain it differently
            </button>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-primary-container text-on-primary-container font-label-md text-label-md px-6 py-2 rounded-full hover:bg-surface-tint transition-colors disabled:opacity-50"
            >
              Share thought
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

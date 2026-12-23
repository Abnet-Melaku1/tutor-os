import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-xl bg-surface-container border border-outline-variant rounded-xl p-8 md:p-12 text-center space-y-6">
        <span className="material-symbols-outlined text-primary text-4xl" aria-hidden="true">auto_stories</span>
        <h1 className="font-headline-md text-headline-md text-on-surface">TutorOS</h1>
        <p className="font-tutor-voice text-tutor-voice text-on-surface-variant italic">
          An AI tutor that remembers what you got wrong last time, and shows you why.
        </p>
        <Link
          href="/study"
          className="inline-flex items-center gap-2 bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md py-3 px-8 rounded-md transition-colors"
        >
          Try the demo
          <span className="material-symbols-outlined text-xl" aria-hidden="true">arrow_forward</span>
        </Link>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          No account needed. Everyone shares one sample learner, so please don&apos;t type anything private.
        </p>
      </div>
    </main>
  );
}

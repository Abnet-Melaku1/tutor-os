const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

// There are no accounts yet: everyone uses the seeded demo learner
export const DEMO_LEARNER_ID = 'c7460613-392e-48d6-8cc3-0deb1ae3e933';

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message ?? 'Something went wrong. Try again.');
  }
  return data as T;
}

export function errorText(err: unknown): string {
  // fetch throws a TypeError when it cannot reach the server at all
  if (err instanceof TypeError) return 'Could not reach the TutorOS server.';
  return err instanceof Error ? err.message : 'Something went wrong.';
}

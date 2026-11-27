export class TimeoutError extends Error {
  constructor(message = "This is taking longer than expected — check your connection and try again.") {
    super(message);
    this.name = 'TimeoutError';
  }
}

/**
 * Races a promise (or any thenable, including Supabase's query/RPC builders)
 * against a timeout. Needed because a stalled network request — e.g. the
 * socket going stale when a phone switches between Wi-Fi and cellular —
 * can leave a fetch() neither resolving nor rejecting for a very long time,
 * which otherwise leaves the UI stuck on a loading state indefinitely.
 */
export function withTimeout<T>(promise: PromiseLike<T>, ms = 15000): Promise<T> {
  return Promise.race([
    Promise.resolve(promise),
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new TimeoutError()), ms);
    }),
  ]);
}

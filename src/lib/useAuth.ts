import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { withTimeout } from './withTimeout';

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    withTimeout(supabase.auth.getSession())
      .then(({ data }) => {
        setSession(data.session);
      })
      .catch(() => {
        // Couldn't confirm a session in time (e.g. network drop mid-check) —
        // treat as logged out rather than leaving the auth gate spinning
        // forever. The user can just log back in.
        setSession(null);
      })
      .finally(() => {
        setLoading(false);
      });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, loading };
}

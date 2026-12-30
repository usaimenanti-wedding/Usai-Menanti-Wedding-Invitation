import { useEffect, useState } from "react";
import type { Session, User } from "@/lib/data/client";
import { dataClient } from "@/lib/data/client";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let revision = 0;
    const { data: sub } = dataClient.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      revision++;
      setSession(next);
      setLoading(false);
    });
    const startedAt = revision;
    dataClient.auth.getSession().then(({ data }) => {
      if (!active || revision !== startedAt) return;
      setSession(data.session);
      setLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const user: User | null = session?.user ?? null;
  const displayName =
    (user?.user_metadata?.["full_name"] as string | undefined) ||
    (user?.user_metadata?.["name"] as string | undefined) ||
    user?.email?.split("@")[0] ||
    "Sahabat";

  return { session, user, loading, displayName, isAuthenticated: !!user };
}

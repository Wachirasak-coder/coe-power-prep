"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";
import { syncFromCloud } from "./store";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) { setReady(true); return; }
    const check = async (s: Session | null) => {
      setSession(s);
      if (s) {
        const { data } = await sb.from("profiles").select("role").eq("id", s.user.id).maybeSingle();
        setIsAdmin(data?.role === "admin");
        syncFromCloud().catch(() => {});
      } else setIsAdmin(false);
      setReady(true);
    };
    sb.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => { check(s); });
    return () => sub.subscription.unsubscribe();
  }, []);
  return { session, isAdmin, ready };
}

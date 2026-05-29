import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import type { AreaId } from "@/lib/adminAreas";

type AppRole = "admin" | "core" | "user" | "moderator";

interface SessionUser { id: string; email: string; full_name?: string }

interface AuthContextValue {
  session: { user: SessionUser } | null;
  user: SessionUser | null;
  isAdmin: boolean;
  isCore: boolean;
  roles: AppRole[];
  areas: string[];
  canAccess: (area: AreaId | null) => boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null, user: null, isAdmin: false, isCore: false, roles: [], areas: [],
  canAccess: () => false, loading: true, signOut: async () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const r = await api<{ user: any; roles: { role: string; areas: string[] }[] }>("/auth/me");
      if (!r.user) { setUser(null); setRoles([]); setAreas([]); return; }
      setUser({ id: r.user.id, email: r.user.email, full_name: r.user.full_name });
      const rs = (r.roles ?? []).map((x) => x.role as AppRole);
      const ar = Array.from(new Set((r.roles ?? []).flatMap((x) => x.areas ?? [])));
      setRoles(rs); setAreas(ar);
    } catch {
      setUser(null); setRoles([]); setAreas([]);
    }
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") load();
    });
    return () => { sub.subscription.unsubscribe(); };
  }, []);

  const isAdmin = roles.includes("admin");
  const isCore = roles.includes("core");
  const canAccess = (area: AreaId | null) => {
    if (isAdmin) return true;
    if (!isCore || !area) return false;
    return areas.includes("all") || areas.includes(area);
  };

  const signOut = async () => { await supabase.auth.signOut(); setUser(null); setRoles([]); setAreas([]); };

  return (
    <AuthContext.Provider
      value={{ session: user ? { user } : null, user, isAdmin, isCore, roles, areas, canAccess, loading, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Shield, ArrowLeft, AlertCircle, Lock } from "lucide-react";
import { toast } from "sonner";

const Auth = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, isAdmin, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const denied = params.get("denied") === "1";

  useEffect(() => {
    if (!loading && user && isAdmin) navigate("/admin", { replace: true });
  }, [user, isAdmin, loading, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Welcome back");
    } catch (err: any) {
      toast.error(err.message || "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <Link
        to="/"
        className="absolute top-6 left-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to site
      </Link>

      <div className="relative w-full max-w-md">
        <div className="glass rounded-3xl p-8 md:p-10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-primary rounded-2xl blur-xl opacity-60" />
              <div className="relative w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
                <Shield className="w-7 h-7 text-primary-foreground" strokeWidth={2.5} />
              </div>
            </div>
            <h1 className="text-2xl font-bold mt-5">Admin Sign In</h1>
            <p className="text-sm text-muted-foreground mt-1">Cyber Shield Center · HRIT</p>
          </div>

          {denied && (
            <div className="mb-6 flex items-start gap-3 p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-sm">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
              <span>Your account doesn't have admin access.</span>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-mono-cyber tracking-widest text-muted-foreground">EMAIL</label>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full px-4 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                placeholder="admin@hrit.edu"
              />
            </div>
            <div>
              <label className="text-xs font-mono-cyber tracking-widest text-muted-foreground">PASSWORD</label>
              <input
                required
                minLength={6}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full px-4 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                placeholder="••••••••"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-cyber w-full justify-center">
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-xs text-center text-muted-foreground inline-flex items-center justify-center gap-1.5 w-full">
            <Lock className="w-3 h-3" />
            Restricted area — accounts are issued by the administrator.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;

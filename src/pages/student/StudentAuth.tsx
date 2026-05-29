import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { GraduationCap, ArrowLeft, Mail } from "lucide-react";
import { toast } from "sonner";

type Mode = "login" | "signup";

const StudentAuth = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [submitting, setSubmitting] = useState(false);
  const [pendingVerify, setPendingVerify] = useState<string | null>(null);

  // form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("");

  useEffect(() => {
    if (!loading && user) navigate("/student", { replace: true });
  }, [user, loading, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back");
      } else {
        if (!fullName.trim()) throw new Error("Please enter your full name");
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/student`,
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
              college: college.trim(),
              branch: branch.trim(),
              year: year.trim(),
            },
          },
        });
        if (error) throw error;
        setPendingVerify(email);
        toast.success("Check your email to verify your account");
      }
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (pendingVerify) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
        <div className="absolute inset-0 grid-bg opacity-50" />
        <div className="relative w-full max-w-md glass rounded-3xl p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
            <Mail className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold mt-5">Verify your email</h1>
          <p className="text-sm text-muted-foreground mt-2">
            We sent a verification link to <span className="text-foreground font-medium">{pendingVerify}</span>.
            Click the link in the email to activate your account, then sign in.
          </p>
          <button
            onClick={() => {
              setPendingVerify(null);
              setMode("login");
              setPassword("");
            }}
            className="btn-cyber w-full justify-center mt-6"
          >
            Back to sign in
          </button>
        </div>
      </div>
    );
  }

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
          <div className="flex flex-col items-center text-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-primary rounded-2xl blur-xl opacity-60" />
              <div className="relative w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
                <GraduationCap className="w-7 h-7 text-primary-foreground" strokeWidth={2.5} />
              </div>
            </div>
            <h1 className="text-2xl font-bold mt-5">Student Portal</h1>
            <p className="text-sm text-muted-foreground mt-1">Cyber Shield Center · HRIT</p>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-background/60 border border-border mb-6">
            {(["login", "signup"] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`py-2 text-sm rounded-lg font-mono-cyber tracking-widest transition-all ${
                  mode === m
                    ? "bg-gradient-primary text-primary-foreground shadow-glow"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "login" ? "SIGN IN" : "SIGN UP"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <Field label="FULL NAME" value={fullName} onChange={setFullName} required placeholder="Aarav Sharma" />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="PHONE" value={phone} onChange={setPhone} type="tel" placeholder="+91 ..." />
                  <Field label="YEAR" value={year} onChange={setYear} placeholder="1st / 2nd / 3rd" />
                </div>
                <Field label="BRANCH" value={branch} onChange={setBranch} placeholder="CSE / IT / ..." />
              </>
            )}
            <Field label="EMAIL" value={email} onChange={setEmail} type="email" required placeholder="you@example.com" />
            <Field
              label="PASSWORD"
              value={password}
              onChange={setPassword}
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
            />

            <button type="submit" disabled={submitting} className="btn-cyber w-full justify-center">
              {submitting ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-xs text-center text-muted-foreground">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-primary hover:underline font-medium"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

const Field = ({
  label,
  value,
  onChange,
  type = "text",
  required,
  minLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  minLength?: number;
  placeholder?: string;
}) => (
  <div>
    <label className="text-xs font-mono-cyber tracking-widest text-muted-foreground">{label}</label>
    <input
      required={required}
      minLength={minLength}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="mt-1 w-full px-4 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
    />
  </div>
);

export default StudentAuth;

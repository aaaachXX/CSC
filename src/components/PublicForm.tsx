import { useState, useCallback } from "react";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Field, Input, Textarea } from "@/components/admin/ui";
import { supabase } from "@/integrations/supabase/client";

export type CustomFieldType =
  | "text"
  | "textarea"
  | "dropdown"
  | "single"
  | "multi"
  | "checkbox";

export interface CustomField {
  id: string;
  type: CustomFieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: string[]; // for dropdown / single / multi
}

export interface PublicFormConfig {
  eyebrow?: string;
  title_line1?: string;
  title_line2?: string;
  description?: string;
  submit_label?: string;
  success_title?: string;
  success_message?: string;
  footer_note?: string;
  interest_label?: string;
  interests?: string[];
  show_college?: boolean;
  show_branch?: boolean;
  show_year?: boolean;
  show_interest?: boolean;
  show_message?: boolean;
  status?: "open" | "closed";
  closed_message?: string;
  custom_fields?: CustomField[];
}

const baseSchema = z.object({
  full_name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  phone: z.string().trim().min(7, "Phone must be at least 7 digits").max(20),
  college: z.string().trim().max(150).optional().or(z.literal("")),
  branch: z.string().trim().max(100).optional().or(z.literal("")),
  year: z.string().trim().max(20).optional().or(z.literal("")),
  interest: z.string().trim().max(100).optional().or(z.literal("")),
  message: z.string().trim().max(1000, "Message must be less than 1000 characters").optional().or(z.literal("")),
});

type BaseData = z.infer<typeof baseSchema>;

const empty: BaseData = {
  full_name: "",
  email: "",
  phone: "",
  college: "",
  branch: "",
  year: "",
  interest: "",
  message: "",
};

interface Props {
  config: PublicFormConfig | null | undefined;
  table: "registrations" | "team_applications";
  fallbackTitle1?: string;
  fallbackTitle2?: string;
}

type AnswerValue = string | string[] | boolean;

const makeCaptcha = () => ({
  a: Math.floor(Math.random() * 9) + 1,
  b: Math.floor(Math.random() * 9) + 1,
});

export const PublicForm = ({ config, table, fallbackTitle1 = "Join", fallbackTitle2 = "Us" }: Props) => {
  const navigate = useNavigate();
  const [form, setForm] = useState<BaseData>(empty);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [done, setDone] = useState(false);
  const [captcha, setCaptcha] = useState(makeCaptcha);
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  const refreshCaptcha = useCallback(() => {
    setCaptcha(makeCaptcha());
    setCaptchaAnswer("");
    setErrors((p) => ({ ...p, captcha: undefined }));
  }, []);

  const c = config ?? {};
  const isClosed = c.status === "closed";
  const customFields = c.custom_fields ?? [];

  const submit = useMutation({
    mutationFn: async ({ data, answersOut }: { data: BaseData; answersOut: Record<string, { label: string; value: AnswerValue }> }) => {
      const { data: userData } = await supabase.auth.getUser();
      const payload = {
        full_name: data.full_name,
        email: data.email,
        phone: data.phone,
        college: data.college || null,
        branch: data.branch || null,
        year: data.year || null,
        interest: data.interest || null,
        message: data.message || null,
        answers: answersOut as any,
        user_id: userData.user?.id ?? null,
      };
      const { error } = await supabase.from(table).insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      setDone(true);
      refreshCaptcha();
      toast.success("Submitted!");
    },
    onError: (e: any) => {
      refreshCaptcha();
      toast.error(e.message ?? "Failed to submit");
    },
  });

  const validateCustom = (): { ok: boolean; errs: Record<string, string> } => {
    const errs: Record<string, string> = {};
    for (const f of customFields) {
      if (!f.required) continue;
      const v = answers[f.id];
      const empty =
        v === undefined ||
        v === null ||
        (typeof v === "string" && v.trim() === "") ||
        (Array.isArray(v) && v.length === 0) ||
        (f.type === "checkbox" && v !== true);
      if (empty) errs[`cf_${f.id}`] = `${f.label} is required`;
    }
    return { ok: Object.keys(errs).length === 0, errs };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = baseSchema.safeParse(form);
    const fieldErrors: Record<string, string> = {};
    if (!result.success) {
      result.error.issues.forEach((i) => {
        const k = i.path[0] as string;
        if (!fieldErrors[k]) fieldErrors[k] = i.message;
      });
    }
    const cv = validateCustom();
    Object.assign(fieldErrors, cv.errs);

    const expected = captcha.a + captcha.b;
    const provided = parseInt(captchaAnswer.trim(), 10);
    if (!captchaAnswer.trim() || isNaN(provided) || provided !== expected) {
      fieldErrors.captcha = "Incorrect answer. Please try again.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      if (fieldErrors.captcha) refreshCaptcha();
      toast.error("Please fix the errors in the form");
      return;
    }
    setErrors({});

    const answersOut: Record<string, { label: string; value: AnswerValue }> = {};
    for (const f of customFields) {
      const v = answers[f.id];
      const isEmpty =
        v === undefined ||
        v === null ||
        (typeof v === "string" && v.trim() === "") ||
        (Array.isArray(v) && v.length === 0) ||
        (f.type === "checkbox" && v === false);
      if (!isEmpty) answersOut[f.id] = { label: f.label, value: v as AnswerValue };
    }

    submit.mutate({ data: result.data!, answersOut });
  };

  const set = <K extends keyof BaseData>(k: K, v: BaseData[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k as string]) setErrors((p) => ({ ...p, [k as string]: undefined }));
  };

  const setAnswer = (id: string, v: AnswerValue) => {
    setAnswers((a) => ({ ...a, [id]: v }));
    const k = `cf_${id}`;
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main className="pt-24 pb-24">
        <div className="container max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>

          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-5">
              <ShieldCheck className="w-4 h-4 text-primary-glow" />
              <span className="text-xs font-mono-cyber tracking-wider text-muted-foreground">
                {c.eyebrow ?? "// JOIN THE CSC"}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
              <span className="text-gradient">{c.title_line1 ?? fallbackTitle1} </span>
              <span className="text-gradient-primary">{c.title_line2 ?? fallbackTitle2}</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              {c.description ?? "Fill the form below and our team will get back to you."}
            </p>
          </div>

          {isClosed ? (
            <div className="glass rounded-3xl p-10 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 border border-destructive/30 text-destructive text-sm font-semibold mb-5">
                <span className="relative flex w-2.5 h-2.5">
                  <span className="absolute inline-flex w-full h-full rounded-full bg-destructive opacity-60 animate-ping" />
                  <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-destructive" />
                </span>
                Closed
              </div>
              <p className="text-muted-foreground text-lg">
                {c.closed_message ?? "This form is currently closed. Please check back soon."}
              </p>
            </div>
          ) : done ? (
            <div className="glass rounded-3xl p-10 text-center">
              <div className="inline-flex w-16 h-16 rounded-full bg-primary/15 items-center justify-center mb-5">
                <CheckCircle2 className="w-8 h-8 text-primary-glow" />
              </div>
              <h2 className="text-2xl font-bold mb-2">{c.success_title ?? "Submitted!"}</h2>
              <p className="text-muted-foreground mb-6">
                {c.success_message ?? "Thanks for reaching out."}{" "}
                <span className="text-foreground font-semibold">{form.email}</span>
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button onClick={() => { setForm(empty); setAnswers({}); setDone(false); }} className="px-5 py-2.5 rounded-full glass hover:bg-secondary/60 transition-colors">
                  Submit another
                </button>
                <button onClick={() => navigate("/")} className="btn-cyber">Back to home</button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="glass rounded-3xl p-6 md:p-8 space-y-5">
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="FULL NAME *">
                  <Input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} placeholder="Jane Doe" maxLength={100} required />
                  {errors.full_name && <p className="text-xs text-destructive mt-1">{errors.full_name}</p>}
                </Field>
                <Field label="EMAIL *">
                  <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="jane@hrit.edu" maxLength={255} required />
                  {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                </Field>
                <Field label="PHONE *">
                  <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98765 43210" maxLength={20} required />
                  {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
                </Field>
                {c.show_college !== false && (
                  <Field label="COLLEGE / UNIVERSITY">
                    <Input value={form.college ?? ""} onChange={(e) => set("college", e.target.value)} placeholder="HRIT University" maxLength={150} />
                  </Field>
                )}
                {c.show_branch !== false && (
                  <Field label="BRANCH">
                    <Input value={form.branch ?? ""} onChange={(e) => set("branch", e.target.value)} placeholder="CSE / IT / ECE…" maxLength={100} />
                  </Field>
                )}
                {c.show_year !== false && (
                  <Field label="YEAR OF STUDY">
                    <Input value={form.year ?? ""} onChange={(e) => set("year", e.target.value)} placeholder="1st / 2nd / 3rd / 4th" maxLength={20} />
                  </Field>
                )}
              </div>

              {c.show_interest !== false && (c.interests?.length ?? 0) > 0 && (
                <Field label={c.interest_label ?? "AREA OF INTEREST"}>
                  <div className="flex flex-wrap gap-2">
                    {(c.interests ?? []).map((i) => {
                      const active = form.interest === i;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => set("interest", active ? "" : i)}
                          className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                            active
                              ? "bg-primary/15 border-primary text-primary"
                              : "bg-background/60 border-border text-muted-foreground hover:border-primary/40"
                          }`}
                        >
                          {i}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              )}

              {customFields.length > 0 && (
                <div className="space-y-5 pt-2">
                  {customFields.map((f) => (
                    <CustomFieldRenderer
                      key={f.id}
                      field={f}
                      value={answers[f.id]}
                      onChange={(v) => setAnswer(f.id, v)}
                      error={errors[`cf_${f.id}`]}
                    />
                  ))}
                </div>
              )}

              {c.show_message !== false && (
                <Field label="MESSAGE (OPTIONAL)" hint={`${(form.message ?? "").length} / 1000`}>
                  <Textarea
                    value={form.message ?? ""}
                    onChange={(e) => set("message", e.target.value)}
                    placeholder="Tell us why you'd like to join…"
                    rows={5}
                    maxLength={1000}
                  />
                  {errors.message && <p className="text-xs text-destructive mt-1">{errors.message}</p>}
                </Field>
              )}

              <Field label="HUMAN CHECK *" hint="Solve to prove you're not a bot">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-background/60 border border-border font-mono-cyber text-base select-none">
                    <span className="text-foreground">{captcha.a}</span>
                    <span className="text-muted-foreground">+</span>
                    <span className="text-foreground">{captcha.b}</span>
                    <span className="text-muted-foreground">=</span>
                    <span className="text-muted-foreground">?</span>
                  </div>
                  <Input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={captchaAnswer}
                    onChange={(e) => {
                      setCaptchaAnswer(e.target.value);
                      if (errors.captcha) setErrors((p) => ({ ...p, captcha: undefined }));
                    }}
                    placeholder="Answer"
                    maxLength={4}
                    className="!w-32"
                    required
                  />
                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    className="p-2.5 rounded-xl glass hover:bg-secondary/60 transition-colors"
                    aria-label="Refresh captcha"
                    title="New question"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                {errors.captcha && <p className="text-xs text-destructive mt-1">{errors.captcha}</p>}
              </Field>

              <button
                type="submit"
                disabled={submit.isPending}
                className="btn-cyber w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submit.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Submitting…
                  </>
                ) : (
                  c.submit_label ?? "Submit"
                )}
              </button>
              <p className="text-xs text-muted-foreground text-center">
                {c.footer_note ?? "By submitting, you agree to be contacted by our team."}
              </p>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

const CustomFieldRenderer = ({
  field,
  value,
  onChange,
  error,
}: {
  field: CustomField;
  value: AnswerValue | undefined;
  onChange: (v: AnswerValue) => void;
  error?: string;
}) => {
  const label = `${field.label.toUpperCase()}${field.required ? " *" : ""}`;
  const opts = field.options ?? [];

  if (field.type === "checkbox") {
    return (
      <div>
        <label className="flex items-start gap-3 px-4 py-3 rounded-xl bg-background/60 border border-border cursor-pointer">
          <input
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className="mt-1"
          />
          <span className="text-sm">
            {field.label}
            {field.required && <span className="text-destructive ml-1">*</span>}
          </span>
        </label>
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </div>
    );
  }

  if (field.type === "textarea") {
    return (
      <Field label={label}>
        <Textarea
          rows={4}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          maxLength={2000}
        />
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </Field>
    );
  }

  if (field.type === "dropdown") {
    return (
      <Field label={label}>
        <select
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        >
          <option value="">{field.placeholder ?? "Select an option…"}</option>
          {opts.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </Field>
    );
  }

  if (field.type === "single") {
    const current = (value as string) ?? "";
    return (
      <Field label={label}>
        <div className="flex flex-wrap gap-2">
          {opts.map((o) => {
            const active = current === o;
            return (
              <button
                key={o}
                type="button"
                onClick={() => onChange(active ? "" : o)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  active
                    ? "bg-primary/15 border-primary text-primary"
                    : "bg-background/60 border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </Field>
    );
  }

  if (field.type === "multi") {
    const current = Array.isArray(value) ? (value as string[]) : [];
    const toggle = (o: string) => {
      onChange(current.includes(o) ? current.filter((x) => x !== o) : [...current, o]);
    };
    return (
      <Field label={label}>
        <div className="flex flex-wrap gap-2">
          {opts.map((o) => {
            const active = current.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => toggle(o)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
                  active
                    ? "bg-primary/15 border-primary text-primary"
                    : "bg-background/60 border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
        {error && <p className="text-xs text-destructive mt-1">{error}</p>}
      </Field>
    );
  }

  // text
  return (
    <Field label={label}>
      <Input
        value={(value as string) ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        maxLength={500}
      />
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </Field>
  );
};

import { ArrowRight, Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";

export const Contact = () => {
  const { data: meta } = useSiteContent<any>("contact_section");
  const { data: settings } = useSiteContent<any>("settings");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await supabase.from("contact_submissions").insert(form);
      if (error) throw error;
      toast.success("Welcome to Cyber Shield!", { description: "We'll be in touch soon." });
      setForm({ name: "", email: "", message: "" });
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      toast.error(err.message || "Could not send. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative py-24 md:py-32">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl glass p-8 md:p-14 max-w-5xl mx-auto">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gradient-primary opacity-20 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-accent opacity-20 blur-3xl" />

          <div className="relative grid lg:grid-cols-2 gap-12">
            <div>
              <div className="font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
                {meta?.eyebrow ?? "// JOIN US"}
              </div>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-5">
                {meta?.title_line1 ?? "Ready to"} <span className="text-gradient-primary">{meta?.title_line2 ?? "defend the future?"}</span>
              </h2>
              <p className="text-muted-foreground mb-8">{meta?.description}</p>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                    <Mail className="w-4 h-4 text-primary-glow" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Email</div>
                    <div className="font-medium">{settings?.email ?? "—"}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-primary-glow" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Location</div>
                    <div className="font-medium">{settings?.location ?? "—"}</div>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-mono-cyber tracking-widest text-muted-foreground">NAME</label>
                <input required type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" placeholder="Your full name" />
              </div>
              <div>
                <label className="text-xs font-mono-cyber tracking-widest text-muted-foreground">EMAIL</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all" placeholder="you@hrit.edu" />
              </div>
              <div>
                <label className="text-xs font-mono-cyber tracking-widest text-muted-foreground">MESSAGE</label>
                <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="mt-1 w-full px-4 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-none" placeholder="Tell us about your interest..." />
              </div>
              <button type="submit" disabled={submitting} className="btn-cyber w-full justify-center group">
                {submitting ? "Sending..." : "Send Message"}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useMemo, useState } from "react";
import { Save, Calendar, Power } from "lucide-react";

interface TimerData {
  enabled: boolean;
  title: string;
  target_date: string;
  ended_message: string;
}

const toLocalInput = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 16);
};

const TimerAdmin = () => {
  const { data } = useSiteContent<TimerData>("countdown_timer");
  const save = useSaveSiteContent("countdown_timer");
  const [form, setForm] = useState<TimerData>({
    enabled: false,
    title: "Event starts in",
    target_date: "",
    ended_message: "We're live!",
  });

  useEffect(() => {
    if (data) setForm({ ...form, ...data });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const preview = useMemo(() => {
    if (!form.target_date) return null;
    const d = new Date(form.target_date);
    if (isNaN(d.getTime())) return null;
    const diff = d.getTime() - Date.now();
    if (diff <= 0) return "Target is in the past";
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return `~ ${days}d ${hours}h from now`;
  }, [form.target_date]);

  return (
    <AdminLayout>
      <PageHeader
        title="Countdown Timer"
        description="Show a live countdown banner at the top of the Hero section."
        actions={
          <button
            onClick={() => save.mutate(form)}
            className="btn-cyber !py-2.5 !px-5 text-sm"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        }
      />

      <Card className="mb-6">
        <div className="flex items-center justify-between gap-4 p-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Power className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <div className="font-semibold">Timer status</div>
              <div className="text-xs text-muted-foreground">
                When off, the countdown is hidden everywhere on the site.
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {([
              { v: true, label: "Active" },
              { v: false, label: "Hidden" },
            ] as const).map((o) => {
              const active = form.enabled === o.v;
              return (
                <button
                  key={String(o.v)}
                  type="button"
                  onClick={() => setForm({ ...form, enabled: o.v })}
                  className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all inline-flex items-center gap-2 ${
                    active
                      ? o.v
                        ? "bg-primary/15 border-primary text-primary"
                        : "bg-destructive/15 border-destructive text-destructive"
                      : "bg-background/60 border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      o.v ? "bg-primary" : "bg-destructive"
                    }`}
                  />
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary-glow" />
          Configuration
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="HEADING" hint="Shown above the digits.">
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Event starts in"
            />
          </Field>
          <Field
            label="TARGET DATE & TIME"
            hint={
              preview
                ? preview
                : "Pick the moment the countdown should reach zero (your local time)."
            }
          >
            <Input
              type="datetime-local"
              value={toLocalInput(form.target_date)}
              onChange={(e) => {
                const v = e.target.value;
                setForm({
                  ...form,
                  target_date: v ? new Date(v).toISOString() : "",
                });
              }}
            />
          </Field>
          <Field
            label="MESSAGE WHEN ENDED"
            hint="Shown after the countdown hits zero."
          >
            <Input
              value={form.ended_message}
              onChange={(e) => setForm({ ...form, ended_message: e.target.value })}
              placeholder="We're live!"
            />
          </Field>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default TimerAdmin;

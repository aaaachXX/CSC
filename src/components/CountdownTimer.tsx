import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";

interface TimerData {
  enabled?: boolean;
  title?: string;
  target_date?: string; // ISO string
  ended_message?: string;
}

const pad = (n: number) => n.toString().padStart(2, "0");

const calc = (target: number) => {
  const diff = Math.max(0, target - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s, ended: diff === 0 };
};

export const CountdownTimer = () => {
  const { data } = useSiteContent<TimerData>("countdown_timer");
  const target = data?.target_date ? new Date(data.target_date).getTime() : 0;
  const [t, setT] = useState(() => calc(target));

  useEffect(() => {
    if (!data?.enabled || !target) return;
    setT(calc(target));
    const id = setInterval(() => setT(calc(target)), 1000);
    return () => clearInterval(id);
  }, [data?.enabled, target]);

  if (!data?.enabled || !target) return null;

  const units = [
    { label: "Days", value: t.d },
    { label: "Hours", value: t.h },
    { label: "Minutes", value: t.m },
    { label: "Seconds", value: t.s },
  ];

  return (
    <div className="mb-10 max-w-3xl mx-auto animate-fade-up">
      <div className="glass rounded-3xl p-6 md:p-8 border border-primary/20 shadow-glow">
        <div className="flex items-center justify-center gap-2 mb-5">
          <Calendar className="w-4 h-4 text-primary-glow" />
          <span className="text-xs md:text-sm font-mono-cyber tracking-[0.25em] text-muted-foreground uppercase">
            {data?.title ?? "Event starts in"}
          </span>
        </div>

        {t.ended ? (
          <div className="text-center text-2xl md:text-3xl font-bold text-gradient-primary">
            {data?.ended_message ?? "We're live!"}
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3 md:gap-5">
            {units.map((u) => (
              <div
                key={u.label}
                className="relative rounded-2xl bg-background/40 border border-border/50 p-3 md:p-5 text-center overflow-hidden"
              >
                <div className="text-3xl md:text-5xl font-bold text-gradient-primary font-mono-cyber tabular-nums">
                  {pad(u.value)}
                </div>
                <div className="mt-1 text-[10px] md:text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {u.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

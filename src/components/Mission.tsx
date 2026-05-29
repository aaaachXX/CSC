import { useSiteContent } from "@/hooks/useSiteContent";
import { DynamicIcon } from "@/components/DynamicIcon";

export const Mission = () => {
  const { data } = useSiteContent<any>("mission");
  const items = data?.items ?? [];

  return (
    <section className="relative py-24 md:py-32">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
          <div>
            <div className="font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
              {data?.eyebrow ?? "// CSC · HRIT"}
            </div>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              {data?.title_line1}<br />
              <span className="text-gradient-primary">{data?.title_line2}</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-10">{data?.description}</p>

            <div className="grid sm:grid-cols-2 gap-4">
              {items.map((it: any, i: number) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="shrink-0 w-11 h-11 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                    <DynamicIcon name={it.icon} className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm mb-1">{it.title}</div>
                    <div className="text-xs text-muted-foreground leading-relaxed">{it.text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative aspect-square max-w-lg mx-auto w-full">
            <div className="absolute inset-0 rounded-full bg-gradient-primary opacity-20 blur-3xl animate-pulse-glow" />
            <div className="absolute inset-8 rounded-full border border-primary/30 animate-[spin_30s_linear_infinite]" />
            <div className="absolute inset-16 rounded-full border border-accent/30 animate-[spin_40s_linear_infinite_reverse]" />
            <div className="absolute inset-24 rounded-full border border-primary-glow/40" />

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-primary rounded-3xl blur-2xl opacity-70" />
                <div className="relative w-32 h-32 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-glow">
                  <svg className="w-16 h-16 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25c-2.5 1.4-5 2.25-9 2.25 0 7.5 3 13.5 9 17.25 6-3.75 9-9.75 9-17.25-4 0-6.5-.85-9-2.25z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                  </svg>
                </div>
              </div>
            </div>

            {[
              { top: "8%", left: "50%", delay: "0s" },
              { top: "50%", left: "92%", delay: "1s" },
              { top: "92%", left: "50%", delay: "2s" },
              { top: "50%", left: "8%", delay: "3s" },
            ].map((d, i) => (
              <div key={i} className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent shadow-glow-pink animate-pulse-glow"
                style={{ top: d.top, left: d.left, animationDelay: d.delay }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

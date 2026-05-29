import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";

export const Roadmap = () => {
  const { data: meta } = useSiteContent<any>("roadmap_section");
  const { data: phases = [] } = useQuery({
    queryKey: ["roadmap_phases_public"],
    queryFn: async () => {
      const { data, error } = await supabase.from("roadmap_phases").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  return (
    <section id="roadmap" className="relative py-24 md:py-32">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-block font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
            {meta?.eyebrow ?? "// EVENT FLOW"}
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
            {meta?.title_line1} <span className="text-gradient-primary">{meta?.title_line2}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{meta?.description}</p>
        </div>

        <div className="relative max-w-5xl mx-auto">
          <div className="absolute left-6 lg:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent" />

          <div className="space-y-10">
            {phases.map((p: any, i: number) => {
              const left = i % 2 === 0;
              return (
                <div key={p.id} className={`relative grid lg:grid-cols-2 gap-6 lg:gap-12 items-center ${left ? "" : "lg:[direction:rtl]"}`}>
                  <div className={`pl-16 lg:pl-0 ${left ? "lg:text-right lg:pr-8" : "lg:[direction:ltr] lg:pl-8"}`}>
                    <div className="card-cyber inline-block w-full lg:max-w-md text-left">
                      <div className="flex items-start justify-between mb-3">
                        <span className="font-mono-cyber text-xs tracking-[0.25em] text-primary-glow">PHASE {p.phase_number}</span>
                        <div className="relative">
                          <div className="absolute inset-0 bg-gradient-primary rounded-full blur opacity-60" />
                          <div className="relative w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                            {p.progress}%
                          </div>
                        </div>
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold mb-3 leading-tight">{p.title}</h3>
                      <div className="font-mono-cyber text-sm text-muted-foreground">{p.time_label}</div>
                    </div>
                  </div>

                  <div className="absolute left-6 lg:left-1/2 top-8 -translate-x-1/2 z-10">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-primary rounded-full blur-md opacity-80 animate-pulse-glow" />
                      <div className="relative w-4 h-4 rounded-full bg-gradient-primary border-2 border-background" />
                    </div>
                  </div>

                  <div className="hidden lg:block" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

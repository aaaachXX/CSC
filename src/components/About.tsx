import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";
import { DynamicIcon } from "@/components/DynamicIcon";

export const About = () => {
  const { data: meta } = useSiteContent<any>("about");
  const { data: pillars = [] } = useQuery({
    queryKey: ["about_pillars_public"],
    queryFn: async () => {
      const { data, error } = await supabase.from("about_pillars").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  return (
    <section id="about" className="relative py-24 md:py-32">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-block font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
            {meta?.eyebrow ?? "// ABOUT US"}
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            {meta?.title_line1} <span className="text-gradient-primary">{meta?.title_line2}</span>
          </h2>
          <p className="text-lg text-muted-foreground">{meta?.description}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((p: any, i: number) => (
            <div key={p.id} className="card-cyber group" style={{ animation: `fade-up 0.6s ${i * 0.1}s both` }}>
              <div className="relative w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-5 shadow-glow group-hover:scale-110 transition-transform">
                <DynamicIcon name={p.icon} className="w-6 h-6 text-primary-foreground" strokeWidth={2} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{p.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
              <div className="mt-5 font-mono-cyber text-[10px] tracking-widest text-muted-foreground/60">
                {String(i + 1).padStart(2, "0")} / {String(pillars.length).padStart(2, "0")}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

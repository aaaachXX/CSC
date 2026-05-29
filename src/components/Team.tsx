import { Linkedin, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";
import { SignedImage } from "@/lib/signedImage";


export const Team = () => {
  const { data: meta } = useSiteContent<any>("team_section");
  const { data: cta } = useSiteContent<any>("team_cta");
  const { data: members = [] } = useQuery({
    queryKey: ["team_members_public"],
    queryFn: async () => {
      const { data, error } = await supabase.from("team_members").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  return (
    <section id="team" className="relative py-24 md:py-32">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-block font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
            {meta?.eyebrow ?? "// CORE TEAM"}
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
            {meta?.title_line1} <span className="text-gradient-primary">{meta?.title_line2}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{meta?.description}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {members.map((m: any, i: number) => (
            <div key={m.id} className="card-cyber text-center group" style={{ animation: `fade-up 0.6s ${i * 0.08}s both` }}>
              <div className="relative w-28 h-28 mx-auto mb-5">
                <div className="absolute inset-0 rounded-full bg-gradient-primary blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
                <div className="relative w-full h-full rounded-full bg-gradient-primary p-[2px]">
                  <div className="w-full h-full rounded-full bg-card overflow-hidden flex items-center justify-center">
                    {m.photo_url ? (
                      <SignedImage src={m.photo_url} alt={m.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-primary-glow" strokeWidth={1.5} />
                    )}
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold mb-1">{m.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{m.role}</p>
              {m.linkedin_url && (
                <a href={m.linkedin_url} target="_blank" rel="noreferrer" aria-label={`${m.name} LinkedIn`}
                  className="inline-flex w-9 h-9 rounded-full bg-secondary hover:bg-primary text-muted-foreground hover:text-primary-foreground items-center justify-center transition-colors">
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
            </div>
          ))}
        </div>

        {cta && (
          <div className="mt-24 md:mt-32 text-center max-w-2xl mx-auto">
            <h3 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
              {cta.title}
            </h3>
            <div className="mx-auto h-[3px] w-16 bg-gradient-primary rounded-full mb-6" />
            <p className="text-muted-foreground text-lg mb-8">{cta.description}</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              {cta.status === "closed" ? (
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="btn-cyber opacity-60 cursor-not-allowed pointer-events-none"
                >
                  {cta.cta_label}
                </button>
              ) : (
                <a href={cta.cta_href || "#"} className="btn-cyber">
                  {cta.cta_label}
                </a>
              )}
              {cta.status === "closed" && cta.note && (
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 border border-destructive/30 text-destructive text-sm font-semibold">
                  <span className="relative flex w-2.5 h-2.5">
                    <span className="absolute inline-flex w-full h-full rounded-full bg-destructive opacity-60 animate-ping" />
                    <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-destructive" />
                  </span>
                  {cta.note.replace(/^[-–—\s]+/, "")}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

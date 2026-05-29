import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";
import { User } from "lucide-react";
import { SignedImage } from "@/lib/signedImage";

const Administration = () => {
  const { data: meta } = useSiteContent<any>("administration");
  const { data: members = [] } = useQuery({
    queryKey: ["administration_members_public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("administration_members")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const leadership = members.filter((m: any) => (m.category ?? "leadership") === "leadership");
  const faculty = members.filter((m: any) => m.category === "faculty");

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />
      <main className="pt-24">
        {/* Leadership / Vice Chancellor's Message */}
        <section className="relative py-16 md:py-24">
          <div className="container">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="inline-block font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
                {meta?.eyebrow ?? "// ADMINISTRATION"}
              </div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
                {meta?.title_line1 ?? "Our"}{" "}
                <span className="text-gradient-primary">{meta?.title_line2 ?? "Leadership"}</span>
              </h1>
              <p className="text-lg text-muted-foreground">
                {meta?.description ??
                  "Messages from the leadership guiding our cyber security initiative."}
              </p>
            </div>

            <div className="space-y-12">
              {leadership.map((m: any, i: number) => (
                <article
                  key={m.id}
                  className="card-cyber group"
                  style={{ animation: `fade-up 0.6s ${i * 0.08}s both` }}
                >
                  <div className="grid md:grid-cols-[280px_1fr] gap-8 items-start">
                    {/* Photo with vertical name band - left */}
                    <div className="relative w-full max-w-[280px] mx-auto md:mx-0">
                      <div className="absolute -inset-3 rounded-2xl bg-gradient-primary blur-2xl opacity-30 group-hover:opacity-60 transition-opacity" />
                      <div className="relative flex h-[360px] rounded-xl overflow-hidden shadow-card">
                        {/* Vertical name band */}
                        <div className="w-12 shrink-0 bg-gradient-to-b from-primary to-accent flex items-center justify-center">
                          <span className="font-mono-cyber text-[11px] tracking-[0.4em] text-primary-foreground uppercase [writing-mode:vertical-rl] rotate-180 whitespace-nowrap">
                            {m.name}
                          </span>
                        </div>
                        {/* Photo */}
                        <div className="flex-1 bg-card overflow-hidden flex items-center justify-center">
                          {m.photo_url ? (
                            <SignedImage
                              src={m.photo_url}
                              alt={m.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-16 h-16 text-primary-glow" strokeWidth={1.5} />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Message - right */}
                    <div className="min-w-0">
                      <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                        {m.post}
                      </h2>
                      {/* Dual-color underline accent */}
                      <div className="flex gap-2 mt-3 mb-6">
                        <span className="block w-10 h-[3px] rounded-full bg-accent" />
                        <span className="block w-16 h-[3px] rounded-full bg-primary-glow" />
                      </div>

                      <p className="font-bold text-foreground underline underline-offset-4 decoration-accent mb-4">
                        Dear HRITU Community:
                      </p>

                      {m.message && (
                        <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                          {m.message}
                        </p>
                      )}

                      <p className="mt-5 text-sm font-mono-cyber tracking-wider text-primary-glow">
                        — {m.name}
                      </p>
                    </div>
                  </div>
                </article>
              ))}

              {leadership.length === 0 && (
                <p className="text-center text-muted-foreground py-12">
                  Leadership messages will appear here soon.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Faculty Coordinators */}
        {faculty.length > 0 && (
          <section className="relative py-16 md:py-24 border-t border-border/40">
            <div className="container">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <div className="inline-block font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
                  {meta?.faculty_eyebrow ?? "// FACULTY COORDINATORS"}
                </div>
                <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                  {meta?.faculty_title_line1 ?? "Meet the"}{" "}
                  <span className="text-gradient-primary">
                    {meta?.faculty_title_line2 ?? "Architects"}
                  </span>
                </h2>
                <p className="text-muted-foreground text-lg">
                  {meta?.faculty_description ??
                    "The mentors guiding our cyber security community."}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {faculty.map((m: any, i: number) => (
                  <div
                    key={m.id}
                    className="card-cyber text-center group"
                    style={{ animation: `fade-up 0.6s ${i * 0.08}s both` }}
                  >
                    <div className="relative w-28 h-28 mx-auto mb-5">
                      <div className="absolute inset-0 rounded-full bg-gradient-primary blur-lg opacity-50 group-hover:opacity-80 transition-opacity" />
                      <div className="relative w-full h-full rounded-full bg-gradient-primary p-[2px]">
                        <div className="w-full h-full rounded-full bg-card overflow-hidden flex items-center justify-center">
                          {m.photo_url ? (
                            <SignedImage
                              src={m.photo_url}
                              alt={m.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-10 h-10 text-primary-glow" strokeWidth={1.5} />
                          )}
                        </div>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-1">{m.name}</h3>
                    <p className="text-sm text-muted-foreground">{m.post}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Administration;

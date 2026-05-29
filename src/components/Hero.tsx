import { ArrowRight, Sparkles, Terminal } from "lucide-react";
import heroBg from "@/assets/cyber-hero-bg.jpg";
import { useSiteContent } from "@/hooks/useSiteContent";
import { CountdownTimer } from "@/components/CountdownTimer";
import { useSignedUrl } from "@/lib/signedImage";

export const Hero = () => {
  const { data } = useSiteContent<any>("hero");
  const { data: signedBg } = useSignedUrl(data?.background_image_url);
  const bg = signedBg || data?.background_image_url || heroBg;
  const stats = data?.stats ?? [];

  return (
    <section id="home" className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden">
      <div className="absolute inset-0 opacity-50" style={{ backgroundImage: `url(${bg})`, backgroundSize: "cover", backgroundPosition: "center" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/70 to-background" />

      <div className="absolute inset-0 grid-bg" />

      <div className="absolute top-1/4 left-[8%] w-3 h-3 rounded-full bg-gradient-primary shadow-glow animate-float-slow" />
      <div className="absolute top-1/3 right-[12%] w-4 h-4 rounded-full bg-accent shadow-glow-pink animate-float-slow" style={{ animationDelay: "1.5s" }} />
      <div className="absolute bottom-1/3 left-[18%] w-2 h-2 rounded-full animate-pulse-glow" style={{ background: "hsl(var(--primary-glow))" }} />
      <div className="absolute bottom-1/4 right-[20%] w-5 h-5 rounded bg-gradient-primary rotate-45 animate-float-slow" style={{ animationDelay: "2.5s" }} />

      <div className="container relative z-10">
        <div className="max-w-4xl mx-auto text-center animate-fade-up">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8">
            <Sparkles className="w-4 h-4 text-primary-glow" />
            <span className="text-xs md:text-sm font-mono-cyber tracking-wider text-muted-foreground">
              {data?.eyebrow ?? "CSC · HRIT UNIVERSITY · STUDENT-LED"}
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.05] tracking-tight mb-6">
            <span className="text-gradient">{data?.title_line1 ?? "Learn. Practice."}</span>
            <br />
            <span className="text-gradient-primary">{data?.title_line2 ?? "Secure the future."}</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            {data?.subtitle ?? ""}
          </p>

          <CountdownTimer />
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <a href={data?.cta_primary_href ?? "#contact"} className="btn-cyber group">
              {data?.cta_primary_label ?? "Join the Center"}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <a href={data?.cta_secondary_href ?? "#roadmap"} className="inline-flex items-center gap-2 px-6 py-3 rounded-full glass text-foreground hover:bg-secondary/60 transition-colors">
              <Terminal className="w-4 h-4" />
              {data?.cta_secondary_label ?? "Explore Roadmap"}
            </a>
          </div>

          {stats.length > 0 && (
            <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-2xl mx-auto">
              {stats.map((s: any, i: number) => (
                <div key={i} className="glass rounded-2xl p-4 md:p-5">
                  <div className="text-2xl md:text-3xl font-bold text-gradient-primary">{s.num}</div>
                  <div className="text-xs md:text-sm text-muted-foreground mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

import { Github, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import logoMain from "@/assets/logo-main.svg";
import logoUniversity from "@/assets/logo-university.png";

export const Footer = () => {
  const { data: settings } = useSiteContent<any>("settings");
  const { data: nav } = useSiteContent<any>("navbar");
  const socials = settings?.socials ?? {};

  const socialIcons: { key: string; Icon: any }[] = [
    { key: "twitter", Icon: Twitter },
    { key: "instagram", Icon: Instagram },
    { key: "linkedin", Icon: Linkedin },
    { key: "github", Icon: Github },
    { key: "youtube", Icon: Youtube },
  ];

  return (
    <footer className="relative pt-16 pb-10 border-t border-border/50">
      <div className="container">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-2">
            <a href="#home" className="inline-flex items-center gap-4 mb-5 flex-wrap">
              <img src={logoMain} alt={nav?.brand ?? "Cyber Shield Center"} className="h-14 w-auto object-contain drop-shadow-[0_0_14px_hsl(var(--primary)/0.45)]" />
              <div className="h-10 w-px bg-border/60 hidden sm:block" />
              <img src={logoUniversity} alt="HRIT University" className="h-14 w-auto object-contain bg-white/95 rounded-md px-2 py-1.5" />
            </a>
            <p className="text-sm text-muted-foreground max-w-sm">{settings?.footer_tagline}</p>
            <div className="flex gap-3 mt-6">
              {socialIcons.map(({ key, Icon }) =>
                socials[key] ? (
                  <a key={key} href={socials[key]} target="_blank" rel="noreferrer"
                    className="w-10 h-10 rounded-full bg-secondary hover:bg-gradient-primary text-muted-foreground hover:text-primary-foreground flex items-center justify-center transition-all hover:-translate-y-0.5"
                    aria-label={key}>
                    <Icon className="w-4 h-4" />
                  </a>
                ) : null
              )}
            </div>
          </div>

          <div>
            <div className="font-mono-cyber text-xs tracking-widest text-primary-glow mb-4">EXPLORE</div>
            <ul className="space-y-2.5 text-sm">
              {(nav?.links ?? []).slice(0, 5).map((l: any) => (
                <li key={l.href + l.label}>
                  <a href={l.href} className="text-muted-foreground hover:text-foreground transition-colors">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-mono-cyber text-xs tracking-widest text-primary-glow mb-4">LEGAL</div>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#faq" className="text-muted-foreground hover:text-foreground transition-colors">FAQ</a></li>
              <li><a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">Contact</a></li>
              <li><a href="/auth" className="text-muted-foreground hover:text-foreground transition-colors">Admin</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div>{settings?.footer_copyright ?? "© 2025 Cyber Shield Center"}</div>
          <div className="font-mono-cyber tracking-widest">{"// SECURE.BUILD.PROTECT"}</div>
        </div>
      </div>
    </footer>
  );
};

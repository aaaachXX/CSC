import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import logoMain from "@/assets/logo-main.svg";

type NavLink = { label: string; href: string; children?: NavLink[] };

const isInternal = (href: string) => href.startsWith("/");

const LinkItem = ({ href, children, onClick, className }: any) =>
  isInternal(href) ? (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  ) : (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  );

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mobileOpenIdx, setMobileOpenIdx] = useState<number | null>(null);
  const { data: nav } = useSiteContent<any>("navbar");
  const { data: teamCta } = useSiteContent<any>("team_cta");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const brand = nav?.brand ?? "Cyber Shield";
  const links: NavLink[] = nav?.links ?? [];
  const ctaLabel = nav?.cta_label ?? "Register Now";
  const ctaHref = nav?.cta_href ?? "/register";
  const ctaClosed = teamCta?.status === "closed";

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? "py-3" : "py-5"}`}>
      <div className="container">
        <nav className={`flex items-center justify-between rounded-full px-5 md:px-7 py-3 transition-all duration-500 ${scrolled ? "glass shadow-card" : "bg-transparent"}`}>
          <a href="/" className="flex items-center group">
            <img
              src={logoMain}
              alt={brand}
              className="h-12 md:h-14 w-auto object-contain drop-shadow-[0_0_14px_hsl(var(--primary)/0.45)]"
            />
          </a>

          <ul className="hidden lg:flex items-center gap-1">
            {links.map((l, i) => {
              const hasChildren = l.children && l.children.length > 0;
              if (!hasChildren) {
                return (
                  <li key={i}>
                    <LinkItem
                      href={l.href}
                      className="px-4 py-2 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
                    >
                      {l.label}
                    </LinkItem>
                  </li>
                );
              }
              return (
                <li key={i} className="relative group">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
                  >
                    {l.label}
                    <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" />
                  </button>
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200">
                    <div className="glass rounded-2xl p-2 min-w-[220px] shadow-card border border-border/50">
                      {l.children!.map((c, j) => (
                        <LinkItem
                          key={j}
                          href={c.href}
                          className="block px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors whitespace-nowrap"
                        >
                          {c.label}
                        </LinkItem>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {ctaClosed ? (
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Registrations closed"
              className="hidden md:inline-flex btn-cyber !py-2.5 !px-5 text-sm opacity-60 cursor-not-allowed pointer-events-none"
            >
              {ctaLabel}
            </button>
          ) : (
            <a href={ctaHref} className="hidden md:inline-flex btn-cyber !py-2.5 !px-5 text-sm">{ctaLabel}</a>
          )}

          <button className="lg:hidden w-10 h-10 rounded-full glass flex items-center justify-center" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            <div className="space-y-1.5">
              <span className={`block w-5 h-0.5 bg-foreground transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`block w-5 h-0.5 bg-foreground transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`block w-5 h-0.5 bg-foreground transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
            </div>
          </button>
        </nav>

        {open && (
          <div className="lg:hidden glass mt-3 rounded-2xl p-3 animate-fade-up">
            {links.map((l, i) => {
              const hasChildren = l.children && l.children.length > 0;
              if (!hasChildren) {
                return (
                  <LinkItem
                    key={i}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block px-4 py-3 rounded-xl text-foreground hover:bg-secondary/60 transition-colors"
                  >
                    {l.label}
                  </LinkItem>
                );
              }
              const isOpen = mobileOpenIdx === i;
              return (
                <div key={i}>
                  <button
                    type="button"
                    onClick={() => setMobileOpenIdx(isOpen ? null : i)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-foreground hover:bg-secondary/60 transition-colors"
                  >
                    <span>{l.label}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="pl-4 mt-1 space-y-1">
                      {l.children!.map((c, j) => (
                        <LinkItem
                          key={j}
                          href={c.href}
                          onClick={() => setOpen(false)}
                          className="block px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
                        >
                          {c.label}
                        </LinkItem>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            {ctaClosed ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="btn-cyber w-full mt-2 justify-center opacity-60 cursor-not-allowed pointer-events-none"
              >
                {ctaLabel}
              </button>
            ) : (
              <a href={ctaHref} onClick={() => setOpen(false)} className="btn-cyber w-full mt-2 justify-center">{ctaLabel}</a>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

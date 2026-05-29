import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";
import { X, ChevronLeft, ChevronRight, Images, Maximize2, Minimize2, Download } from "lucide-react";
import { SignedImage, useSignedUrl } from "@/lib/signedImage";


interface GalleryItem {
  id: string;
  image_url: string;
  title: string | null;
  category: string;
  sort_order: number;
}
interface GalleryMeta {
  eyebrow?: string;
  title_line1?: string;
  title_line2?: string;
  description?: string;
}

export const Gallery = () => {
  const { data: meta } = useSiteContent<GalleryMeta>("gallery_section");
  const { data: items = [] } = useQuery({
    queryKey: ["gallery_items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery_items")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as GalleryItem[];
    },
  });

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category || "general"));
    return ["all", ...Array.from(set)];
  }, [items]);

  const [active, setActive] = useState<string>("all");
  useEffect(() => {
    if (active !== "all" && !categories.includes(active)) setActive("all");
  }, [categories, active]);

  const filtered = useMemo(
    () => (active === "all" ? items : items.filter((i) => (i.category || "general") === active)),
    [items, active]
  );

  const [lightbox, setLightbox] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const close = () => setLightbox(null);
  const next = () => setLightbox((i) => (i === null ? null : (i + 1) % filtered.length));
  const prev = () => setLightbox((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (e) {
      console.warn("Fullscreen toggle failed", e);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) return; // let browser exit fullscreen first
        close();
      }
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key.toLowerCase() === "f") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [lightbox, filtered.length]);

  return (
    <section id="gallery" className="relative py-24 md:py-32">
      <div className="container">
        <div className="text-center mb-14 max-w-3xl mx-auto">
          <div className="font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-3">
            // {meta?.eyebrow ?? "GALLERY"}
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
            <span className="text-foreground">{meta?.title_line1 ?? "Moments"} </span>
            <span className="text-gradient-primary">{meta?.title_line2 ?? "Captured"}</span>
          </h2>
          {meta?.description && (
            <p className="text-muted-foreground text-lg">{meta.description}</p>
          )}
        </div>

        {categories.length > 2 && (
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {categories.map((c) => {
              const isActive = active === c;
              return (
                <button
                  key={c}
                  onClick={() => setActive(c)}
                  className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all border ${
                    isActive
                      ? "bg-gradient-primary text-primary-foreground border-transparent shadow-glow"
                      : "glass border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/40"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground glass rounded-2xl">
            <Images className="w-10 h-10 mx-auto mb-3 opacity-50" />
            <p>No images yet.</p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 [column-fill:_balance]">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setLightbox(idx)}
                className="group relative mb-4 block w-full overflow-hidden rounded-2xl border border-border/50 break-inside-avoid focus:outline-none focus:ring-2 focus:ring-primary/60"
              >
                <SignedImage
                  src={item.image_url}
                  alt={item.title ?? "Gallery image"}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/90 via-background/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {item.title && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="font-semibold text-foreground text-left">{item.title}</div>
                    <div className="text-xs text-muted-foreground capitalize text-left">{item.category}</div>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {lightbox !== null && filtered[lightbox] && (
        <Lightbox
          item={filtered[lightbox]}
          index={lightbox}
          total={filtered.length}
          isFullscreen={isFullscreen}
          onClose={close}
          onPrev={prev}
          onNext={next}
          onToggleFullscreen={toggleFullscreen}
        />
      )}
    </section>
  );
};

const Lightbox = ({
  item,
  index,
  total,
  isFullscreen,
  onClose,
  onPrev,
  onNext,
  onToggleFullscreen,
}: {
  item: GalleryItem;
  index: number;
  total: number;
  isFullscreen: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFullscreen: () => void;
}) => {
  const { data: signed } = useSignedUrl(item.image_url);
  return (
    <div
      className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-up"
      onClick={onClose}
    >
      <div className="absolute top-5 right-5 flex items-center gap-2 z-10">
        {signed && (
          <a
            href={signed}
            download
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="w-11 h-11 rounded-full glass flex items-center justify-center hover:bg-secondary/60 transition-colors"
            aria-label="Download"
            title="Download"
          >
            <Download className="w-5 h-5" />
          </a>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFullscreen(); }}
          className="w-11 h-11 rounded-full glass flex items-center justify-center hover:bg-secondary/60 transition-colors"
          aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          title={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
        >
          {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="w-11 h-11 rounded-full glass flex items-center justify-center hover:bg-secondary/60 transition-colors"
          aria-label="Close"
          title="Close (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      {total > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
            className="absolute left-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-secondary/60 transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            className="absolute right-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-secondary/60 transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}
      <div
        className={`relative w-full flex flex-col items-center ${isFullscreen ? "max-w-none max-h-screen" : "max-w-6xl max-h-[90vh]"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <SignedImage
          src={item.image_url}
          alt={item.title ?? "Gallery image"}
          className={`w-auto object-contain ${
            isFullscreen
              ? "max-h-screen max-w-screen"
              : "max-h-[80vh] rounded-2xl border border-border/50 shadow-card"
          }`}
        />
        {item.title && !isFullscreen && (
          <div className="mt-4 text-center">
            <div className="font-semibold">{item.title}</div>
            <div className="text-xs text-muted-foreground capitalize">
              {item.category} · {index + 1} / {total}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


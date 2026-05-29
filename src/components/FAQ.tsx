import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteContent } from "@/hooks/useSiteContent";

export const FAQ = () => {
  const { data: meta } = useSiteContent<any>("faq_section");
  const { data: faqs = [] } = useQuery({
    queryKey: ["faq_items_public"],
    queryFn: async () => {
      const { data, error } = await supabase.from("faq_items").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  return (
    <section id="faq" className="relative py-24 md:py-32">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-block font-mono-cyber text-xs tracking-[0.3em] text-primary-glow mb-4">
            {meta?.eyebrow ?? "// QUESTIONS"}
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
            {meta?.title_line1 ?? "Frequently"} <span className="text-gradient-primary">{meta?.title_line2 ?? "Asked"}</span>
          </h2>
        </div>

        <div className="max-w-3xl mx-auto glass rounded-3xl p-2 md:p-4">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f: any, i: number) => (
              <AccordionItem key={f.id} value={`item-${i}`} className="border-border/50 last:border-0 px-4">
                <AccordionTrigger className="text-left font-semibold text-base md:text-lg hover:text-primary-glow hover:no-underline py-5">
                  {f.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-5">
                  {f.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

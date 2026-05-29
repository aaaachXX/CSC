import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";

const FAQAdmin = () => {
  const { data: meta } = useSiteContent<any>("faq_section");
  const saveMeta = useSaveSiteContent("faq_section");
  const [secForm, setSecForm] = useState<any>(null);
  useEffect(() => { if (meta) setSecForm(meta); }, [meta]);

  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["faq_items"],
    queryFn: async () => {
      const { data, error } = await supabase.from("faq_items").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const save = useMutation({
    mutationFn: async (it: any) => { const { error } = await supabase.from("faq_items").upsert(it); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["faq_items"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("faq_items").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["faq_items"] }); toast.success("Deleted"); },
  });

  const add = async () => {
    const { error } = await supabase.from("faq_items").insert({ question: "New question?", answer: "Answer here.", sort_order: items.length + 1 });
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["faq_items"] });
  };

  return (
    <AdminLayout>
      <PageHeader title="FAQ" description="Frequently asked questions shown on the homepage." />

      {secForm && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Section heading</h2>
            <button onClick={() => saveMeta.mutate(secForm)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save heading</button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <Field label="EYEBROW"><Input value={secForm.eyebrow ?? ""} onChange={(e) => setSecForm({ ...secForm, eyebrow: e.target.value })} /></Field>
            <Field label="TITLE 1"><Input value={secForm.title_line1 ?? ""} onChange={(e) => setSecForm({ ...secForm, title_line1: e.target.value })} /></Field>
            <Field label="TITLE 2 (gradient)"><Input value={secForm.title_line2 ?? ""} onChange={(e) => setSecForm({ ...secForm, title_line2: e.target.value })} /></Field>
          </div>
        </Card>
      )}

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold">Questions ({items.length})</h2>
        <button onClick={add} className="btn-cyber !py-2 !px-4 text-sm"><Plus className="w-4 h-4" />Add</button>
      </div>

      <div className="space-y-3">
        {items.map((it: any) => <FAQRow key={it.id} item={it} onSave={save.mutate} onDelete={() => del.mutate(it.id)} />)}
      </div>
    </AdminLayout>
  );
};

const FAQRow = ({ item, onSave, onDelete }: any) => {
  const [it, setIt] = useState(item);
  useEffect(() => setIt(item), [item]);
  return (
    <Card>
      <div className="space-y-3">
        <Field label="QUESTION"><Input value={it.question} onChange={(e) => setIt({ ...it, question: e.target.value })} /></Field>
        <Field label="ANSWER"><Textarea rows={3} value={it.answer} onChange={(e) => setIt({ ...it, answer: e.target.value })} /></Field>
        <div className="flex gap-3 items-end">
          <Field label="ORDER"><Input className="!w-24" type="number" value={it.sort_order} onChange={(e) => setIt({ ...it, sort_order: +e.target.value })} /></Field>
          <div className="flex gap-2 ml-auto">
            <button onClick={() => onSave(it)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save</button>
            <button onClick={onDelete} className="px-3 py-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default FAQAdmin;

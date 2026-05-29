import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Save, GripVertical } from "lucide-react";
import { toast } from "sonner";

interface AboutMeta { eyebrow: string; title_line1: string; title_line2: string; description: string; }

const ICONS = ["Lock", "Network", "Bug", "Cpu", "Shield", "Code2", "Terminal", "Zap", "Eye", "Server", "Database", "Wifi"];

const AboutAdmin = () => {
  const { data: meta } = useSiteContent<AboutMeta>("about");
  const saveMeta = useSaveSiteContent("about");
  const [form, setForm] = useState<AboutMeta | null>(null);
  const qc = useQueryClient();

  useEffect(() => { if (meta) setForm(meta); }, [meta]);

  const { data: pillars = [] } = useQuery({
    queryKey: ["about_pillars"],
    queryFn: async () => {
      const { data, error } = await supabase.from("about_pillars").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const upsertPillar = useMutation({
    mutationFn: async (p: any) => {
      const { error } = await supabase.from("about_pillars").upsert(p);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["about_pillars"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });

  const deletePillar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("about_pillars").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["about_pillars"] }); toast.success("Deleted"); },
  });

  const addPillar = async () => {
    const { error } = await supabase.from("about_pillars").insert({
      icon: "Shield", title: "New pillar", description: "Describe it…", sort_order: pillars.length + 1,
    });
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["about_pillars"] });
  };

  return (
    <AdminLayout>
      <PageHeader title="About Section" description="Intro copy and the four pillar cards." />

      {form && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Section Heading</h2>
            <button onClick={() => saveMeta.mutate(form)} disabled={saveMeta.isPending} className="btn-cyber !py-2 !px-4 text-sm">
              <Save className="w-4 h-4" /> Save heading
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="EYEBROW"><Input value={form.eyebrow} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
            <Field label="TITLE LINE 1"><Input value={form.title_line1} onChange={(e) => setForm({ ...form, title_line1: e.target.value })} /></Field>
            <Field label="TITLE LINE 2 (gradient)"><Input value={form.title_line2} onChange={(e) => setForm({ ...form, title_line2: e.target.value })} /></Field>
            <Field label="DESCRIPTION"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold">Pillars ({pillars.length})</h2>
          <button onClick={addPillar} className="btn-cyber !py-2 !px-4 text-sm"><Plus className="w-4 h-4" /> Add Pillar</button>
        </div>

        <div className="space-y-3">
          {pillars.map((p: any) => (
            <PillarRow key={p.id} pillar={p} onSave={(v) => upsertPillar.mutate(v)} onDelete={() => deletePillar.mutate(p.id)} icons={ICONS} />
          ))}
          {pillars.length === 0 && <p className="text-sm text-muted-foreground">No pillars yet — add one above.</p>}
        </div>
      </Card>
    </AdminLayout>
  );
};

const PillarRow = ({ pillar, onSave, onDelete, icons }: any) => {
  const [p, setP] = useState(pillar);
  useEffect(() => setP(pillar), [pillar]);
  return (
    <div className="grid grid-cols-1 md:grid-cols-[auto_140px_1fr_2fr_auto_auto] gap-3 items-center p-4 rounded-xl bg-background/40 border border-border/50">
      <GripVertical className="w-4 h-4 text-muted-foreground hidden md:block" />
      <select
        value={p.icon}
        onChange={(e) => setP({ ...p, icon: e.target.value })}
        className="px-3 py-2 rounded-lg bg-background/60 border border-border text-sm"
      >
        {icons.map((i: string) => <option key={i} value={i}>{i}</option>)}
      </select>
      <Input value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} placeholder="Title" />
      <Input value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} placeholder="Description" />
      <Input className="!w-20" type="number" value={p.sort_order} onChange={(e) => setP({ ...p, sort_order: +e.target.value })} />
      <div className="flex gap-2">
        <button onClick={() => onSave(p)} className="px-3 py-2 rounded-lg bg-primary/20 text-primary-glow hover:bg-primary/30 text-sm"><Save className="w-4 h-4" /></button>
        <button onClick={onDelete} className="px-3 py-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
};

export default AboutAdmin;

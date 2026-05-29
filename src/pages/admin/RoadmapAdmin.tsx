import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";

const RoadmapAdmin = () => {
  const { data: meta } = useSiteContent<any>("roadmap_section");
  const saveMeta = useSaveSiteContent("roadmap_section");
  const [secForm, setSecForm] = useState<any>(null);
  useEffect(() => { if (meta) setSecForm(meta); }, [meta]);

  const qc = useQueryClient();
  const { data: phases = [] } = useQuery({
    queryKey: ["roadmap_phases"],
    queryFn: async () => {
      const { data, error } = await supabase.from("roadmap_phases").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const save = useMutation({
    mutationFn: async (p: any) => { const { error } = await supabase.from("roadmap_phases").upsert(p); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["roadmap_phases"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("roadmap_phases").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["roadmap_phases"] }); toast.success("Deleted"); },
  });

  const addPhase = async () => {
    const next = phases.length + 1;
    const { error } = await supabase.from("roadmap_phases").insert({
      phase_number: String(next).padStart(2, "0"),
      title: "New Phase", time_label: "00:00 — 00:00", progress: 0, sort_order: next,
    });
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["roadmap_phases"] });
  };

  return (
    <AdminLayout>
      <PageHeader title="Roadmap" description="Event/program phases shown on the timeline." />

      {secForm && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Section heading</h2>
            <button onClick={() => saveMeta.mutate(secForm)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save heading</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="EYEBROW"><Input value={secForm.eyebrow ?? ""} onChange={(e) => setSecForm({ ...secForm, eyebrow: e.target.value })} /></Field>
            <Field label="TITLE 1"><Input value={secForm.title_line1 ?? ""} onChange={(e) => setSecForm({ ...secForm, title_line1: e.target.value })} /></Field>
            <Field label="TITLE 2"><Input value={secForm.title_line2 ?? ""} onChange={(e) => setSecForm({ ...secForm, title_line2: e.target.value })} /></Field>
            <Field label="DESCRIPTION"><Input value={secForm.description ?? ""} onChange={(e) => setSecForm({ ...secForm, description: e.target.value })} /></Field>
          </div>
        </Card>
      )}

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold">Phases ({phases.length})</h2>
        <button onClick={addPhase} className="btn-cyber !py-2 !px-4 text-sm"><Plus className="w-4 h-4" />Add Phase</button>
      </div>

      <div className="space-y-3">
        {phases.map((p: any) => <PhaseRow key={p.id} phase={p} onSave={save.mutate} onDelete={() => del.mutate(p.id)} />)}
      </div>
    </AdminLayout>
  );
};

const PhaseRow = ({ phase, onSave, onDelete }: any) => {
  const [p, setP] = useState(phase);
  useEffect(() => setP(phase), [phase]);
  return (
    <Card>
      <div className="grid grid-cols-1 md:grid-cols-[100px_1fr_180px_120px_100px_auto] gap-3 items-end">
        <Field label="PHASE #"><Input value={p.phase_number} onChange={(e) => setP({ ...p, phase_number: e.target.value })} /></Field>
        <Field label="TITLE"><Input value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} /></Field>
        <Field label="TIME LABEL"><Input value={p.time_label} onChange={(e) => setP({ ...p, time_label: e.target.value })} /></Field>
        <Field label="PROGRESS %"><Input type="number" min={0} max={100} value={p.progress} onChange={(e) => setP({ ...p, progress: +e.target.value })} /></Field>
        <Field label="ORDER"><Input type="number" value={p.sort_order} onChange={(e) => setP({ ...p, sort_order: +e.target.value })} /></Field>
        <div className="flex gap-2">
          <button onClick={() => onSave(p)} className="px-3 py-2.5 rounded-xl bg-primary/20 text-primary-glow hover:bg-primary/30"><Save className="w-4 h-4" /></button>
          <button onClick={onDelete} className="px-3 py-2.5 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></button>
        </div>
      </div>
    </Card>
  );
};

export default RoadmapAdmin;

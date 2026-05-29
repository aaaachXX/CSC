import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Save, Users } from "lucide-react";
import { toast } from "sonner";

const sb = supabase as any;

const EventsAdmin = () => {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["events"],
    queryFn: async () => {
      const { data, error } = await sb.from("events").select("*").order("sort_order").order("event_date");
      if (error) throw error;
      return data;
    },
  });

  const save = useMutation({
    mutationFn: async (it: any) => { const { error } = await sb.from("events").upsert(it); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["events"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await sb.from("events").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["events"] }); toast.success("Deleted"); },
  });

  const add = async () => {
    const { error } = await sb.from("events").insert({ title: "New Event", description: "", registration_open: true, sort_order: items.length + 1 });
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["events"] });
  };

  return (
    <AdminLayout>
      <PageHeader title="Events" description="Events that approved students can browse and register for from their portal." />
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold">All events ({items.length})</h2>
        <button onClick={add} className="btn-cyber !py-2 !px-4 text-sm"><Plus className="w-4 h-4" />Add</button>
      </div>
      <div className="space-y-3">
        {items.map((it: any) => <Row key={it.id} item={it} onSave={save.mutate} onDelete={() => del.mutate(it.id)} />)}
      </div>
    </AdminLayout>
  );
};

const Row = ({ item, onSave, onDelete }: any) => {
  const [it, setIt] = useState(item);
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => setIt(item), [item]);
  useEffect(() => {
    (async () => {
      const { count } = await sb.from("event_registrations").select("*", { count: "exact", head: true }).eq("event_id", item.id);
      setCount(count ?? 0);
    })();
  }, [item.id]);
  const dateLocal = it.event_date ? new Date(it.event_date).toISOString().slice(0, 16) : "";
  return (
    <Card>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Field label="TITLE"><Input value={it.title} onChange={(e) => setIt({ ...it, title: e.target.value })} /></Field>
          {count !== null && (
            <span className="ml-3 text-xs inline-flex items-center gap-1 text-muted-foreground"><Users className="w-3 h-3" />{count} registered</span>
          )}
        </div>
        <Field label="DESCRIPTION"><Textarea rows={3} value={it.description ?? ""} onChange={(e) => setIt({ ...it, description: e.target.value })} /></Field>
        <div className="grid md:grid-cols-3 gap-3">
          <Field label="DATE & TIME"><Input type="datetime-local" value={dateLocal} onChange={(e) => setIt({ ...it, event_date: e.target.value ? new Date(e.target.value).toISOString() : null })} /></Field>
          <Field label="LOCATION"><Input value={it.location ?? ""} onChange={(e) => setIt({ ...it, location: e.target.value })} /></Field>
          <Field label="MAX PARTICIPANTS"><Input type="number" value={it.max_participants ?? ""} onChange={(e) => setIt({ ...it, max_participants: e.target.value ? +e.target.value : null })} /></Field>
        </div>
        <Field label="COVER IMAGE URL"><Input value={it.cover_image_url ?? ""} onChange={(e) => setIt({ ...it, cover_image_url: e.target.value })} /></Field>
        <div className="flex gap-3 items-end">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!it.registration_open} onChange={(e) => setIt({ ...it, registration_open: e.target.checked })} />
            Registration open
          </label>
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

export default EventsAdmin;

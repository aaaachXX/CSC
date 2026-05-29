import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Save, Pin } from "lucide-react";
import { toast } from "sonner";

const sb = supabase as any;

const AnnouncementsAdmin = () => {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const { data, error } = await sb.from("announcements").select("*").order("pinned", { ascending: false }).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const save = useMutation({
    mutationFn: async (it: any) => { const { error } = await sb.from("announcements").upsert(it); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["announcements"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });
  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await sb.from("announcements").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["announcements"] }); toast.success("Deleted"); },
  });
  const add = async () => {
    const { error } = await sb.from("announcements").insert({ title: "New announcement", body: "", published: true });
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["announcements"] });
  };
  return (
    <AdminLayout>
      <PageHeader title="Announcements" description="Notices broadcast to all approved students on their dashboard." />
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold">All announcements ({items.length})</h2>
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
  useEffect(() => setIt(item), [item]);
  return (
    <Card>
      <div className="space-y-3">
        <Field label="TITLE"><Input value={it.title} onChange={(e) => setIt({ ...it, title: e.target.value })} /></Field>
        <Field label="BODY"><Textarea rows={4} value={it.body ?? ""} onChange={(e) => setIt({ ...it, body: e.target.value })} /></Field>
        <div className="flex flex-wrap gap-4 items-end">
          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={!!it.published} onChange={(e) => setIt({ ...it, published: e.target.checked })} />Published</label>
          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={!!it.pinned} onChange={(e) => setIt({ ...it, pinned: e.target.checked })} /><Pin className="w-3 h-3" />Pinned</label>
          <div className="flex gap-2 ml-auto">
            <button onClick={() => onSave(it)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save</button>
            <button onClick={onDelete} className="px-3 py-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AnnouncementsAdmin;

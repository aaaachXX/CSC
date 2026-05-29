import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";

interface MissionData {
  eyebrow: string;
  title_line1: string;
  title_line2: string;
  description: string;
  items: { icon: string; title: string; text: string }[];
}

const ICONS = ["Target", "Eye", "GraduationCap", "Users", "Shield", "Lock", "Zap", "Code2", "Terminal", "Award"];

const MissionAdmin = () => {
  const { data } = useSiteContent<MissionData>("mission");
  const save = useSaveSiteContent("mission");
  const [form, setForm] = useState<MissionData | null>(null);
  useEffect(() => { if (data) setForm(data); }, [data]);
  if (!form) return <AdminLayout>Loading…</AdminLayout>;

  const updateItem = (i: number, key: keyof MissionData["items"][0], v: string) => {
    const items = [...form.items]; items[i] = { ...items[i], [key]: v }; setForm({ ...form, items });
  };

  return (
    <AdminLayout>
      <PageHeader title="Mission & Vision" description="The mission text and value-prop list."
        actions={<button onClick={() => save.mutate(form)} className="btn-cyber"><Save className="w-4 h-4" />Save</button>}
      />
      <Card className="mb-5">
        <h2 className="font-semibold mb-4">Section</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="EYEBROW"><Input value={form.eyebrow} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} /></Field>
          <Field label="TITLE LINE 1"><Input value={form.title_line1} onChange={(e) => setForm({ ...form, title_line1: e.target.value })} /></Field>
          <Field label="TITLE LINE 2 (gradient)"><Input value={form.title_line2} onChange={(e) => setForm({ ...form, title_line2: e.target.value })} /></Field>
          <Field label="DESCRIPTION"><Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Value items</h2>
          <button
            onClick={() => setForm({ ...form, items: [...form.items, { icon: "Target", title: "", text: "" }] })}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary text-sm">
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>
        <div className="space-y-3">
          {form.items.map((it, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-[140px_1fr_2fr_auto] gap-3 items-end p-4 rounded-xl bg-background/40 border border-border/50">
              <Field label="ICON">
                <select value={it.icon} onChange={(e) => updateItem(i, "icon", e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-background/60 border border-border text-sm">
                  {ICONS.map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
              </Field>
              <Field label="TITLE"><Input value={it.title} onChange={(e) => updateItem(i, "title", e.target.value)} /></Field>
              <Field label="TEXT"><Input value={it.text} onChange={(e) => updateItem(i, "text", e.target.value)} /></Field>
              <button onClick={() => setForm({ ...form, items: form.items.filter((_, j) => j !== i) })}
                className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </Card>
    </AdminLayout>
  );
};

export default MissionAdmin;

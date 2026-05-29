import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useState } from "react";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Plus, Trash2, Save } from "lucide-react";

interface HeroData {
  eyebrow: string;
  title_line1: string;
  title_line2: string;
  subtitle: string;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  stats: { num: string; label: string }[];
  background_image_url?: string;
}

const HeroAdmin = () => {
  const { data, isLoading } = useSiteContent<HeroData>("hero");
  const save = useSaveSiteContent("hero");
  const [form, setForm] = useState<HeroData | null>(null);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  if (isLoading || !form) return <AdminLayout><div className="text-muted-foreground">Loading…</div></AdminLayout>;

  const updateStat = (i: number, field: "num" | "label", v: string) => {
    const stats = [...form.stats];
    stats[i] = { ...stats[i], [field]: v };
    setForm({ ...form, stats });
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Hero Section"
        description="Top of the homepage — title, subtitle, CTAs, stats and background."
        actions={
          <button onClick={() => save.mutate(form)} disabled={save.isPending} className="btn-cyber">
            <Save className="w-4 h-4" /> {save.isPending ? "Saving..." : "Save"}
          </button>
        }
      />

      <div className="space-y-5">
        <Card>
          <h2 className="font-semibold mb-4">Headline</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="EYEBROW (small label)">
              <Input value={form.eyebrow} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} />
            </Field>
            <Field label="TITLE — LINE 1">
              <Input value={form.title_line1} onChange={(e) => setForm({ ...form, title_line1: e.target.value })} />
            </Field>
            <Field label="TITLE — LINE 2 (gradient)">
              <Input value={form.title_line2} onChange={(e) => setForm({ ...form, title_line2: e.target.value })} />
            </Field>
            <Field label="SUBTITLE">
              <Textarea rows={2} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
            </Field>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">Buttons</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="PRIMARY LABEL">
              <Input value={form.cta_primary_label} onChange={(e) => setForm({ ...form, cta_primary_label: e.target.value })} />
            </Field>
            <Field label="PRIMARY LINK" hint="e.g. #contact or https://...">
              <Input value={form.cta_primary_href} onChange={(e) => setForm({ ...form, cta_primary_href: e.target.value })} />
            </Field>
            <Field label="SECONDARY LABEL">
              <Input value={form.cta_secondary_label} onChange={(e) => setForm({ ...form, cta_secondary_label: e.target.value })} />
            </Field>
            <Field label="SECONDARY LINK">
              <Input value={form.cta_secondary_href} onChange={(e) => setForm({ ...form, cta_secondary_href: e.target.value })} />
            </Field>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Stats</h2>
            <button
              onClick={() => setForm({ ...form, stats: [...form.stats, { num: "", label: "" }] })}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary text-sm hover:bg-secondary/70"
            >
              <Plus className="w-4 h-4" /> Add stat
            </button>
          </div>
          <div className="space-y-3">
            {form.stats.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-3 items-end">
                <Field label="NUMBER">
                  <Input value={s.num} onChange={(e) => updateStat(i, "num", e.target.value)} />
                </Field>
                <Field label="LABEL">
                  <Input value={s.label} onChange={(e) => updateStat(i, "label", e.target.value)} />
                </Field>
                <button
                  onClick={() => setForm({ ...form, stats: form.stats.filter((_, j) => j !== i) })}
                  className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">Background Image (optional)</h2>
          <ImageUpload
            folder="hero"
            value={form.background_image_url}
            onChange={(url) => setForm({ ...form, background_image_url: url })}
          />
          <p className="text-xs text-muted-foreground mt-2">Leave empty to use the default cyber background.</p>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default HeroAdmin;

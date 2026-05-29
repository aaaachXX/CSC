import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useState } from "react";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Plus, Trash2, Save, ChevronRight } from "lucide-react";

interface SubLink { label: string; href: string }
interface NavLink { label: string; href: string; children?: SubLink[] }
interface NavbarData {
  brand: string;
  tagline: string;
  logo_url?: string;
  cta_label: string;
  cta_href: string;
  links: NavLink[];
}

const NavbarAdmin = () => {
  const { data } = useSiteContent<NavbarData>("navbar");
  const save = useSaveSiteContent("navbar");
  const [form, setForm] = useState<NavbarData | null>(null);
  useEffect(() => { if (data) setForm(data); }, [data]);
  if (!form) return <AdminLayout>Loading…</AdminLayout>;

  const updateLink = (i: number, patch: Partial<NavLink>) => {
    const links = [...form.links];
    links[i] = { ...links[i], ...patch };
    setForm({ ...form, links });
  };

  const updateChild = (i: number, j: number, patch: Partial<SubLink>) => {
    const links = [...form.links];
    const children = [...(links[i].children ?? [])];
    children[j] = { ...children[j], ...patch };
    links[i] = { ...links[i], children };
    setForm({ ...form, links });
  };

  const addChild = (i: number) => {
    const links = [...form.links];
    const children = [...(links[i].children ?? []), { label: "New", href: "/" }];
    links[i] = { ...links[i], children };
    setForm({ ...form, links });
  };

  const removeChild = (i: number, j: number) => {
    const links = [...form.links];
    const children = (links[i].children ?? []).filter((_, k) => k !== j);
    links[i] = { ...links[i], children };
    setForm({ ...form, links });
  };

  return (
    <AdminLayout>
      <PageHeader title="Navbar" description="Brand, navigation links and CTA button."
        actions={<button onClick={() => save.mutate(form)} className="btn-cyber"><Save className="w-4 h-4" />Save</button>} />

      <Card className="mb-5">
        <h2 className="font-semibold mb-4">Brand</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="BRAND NAME"><Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></Field>
          <Field label="TAGLINE"><Input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></Field>
        </div>
        <div className="mt-4">
          <Field label="LOGO (optional — replaces shield icon)">
            <ImageUpload folder="logo" value={form.logo_url} onChange={(url) => setForm({ ...form, logo_url: url })} />
          </Field>
        </div>
      </Card>

      <Card className="mb-5">
        <h2 className="font-semibold mb-4">CTA Button</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="LABEL"><Input value={form.cta_label} onChange={(e) => setForm({ ...form, cta_label: e.target.value })} /></Field>
          <Field label="LINK"><Input value={form.cta_href} onChange={(e) => setForm({ ...form, cta_href: e.target.value })} /></Field>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Navigation Links</h2>
          <button
            onClick={() => setForm({ ...form, links: [...form.links, { label: "", href: "#" }] })}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary text-sm">
            <Plus className="w-4 h-4" />Add link
          </button>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          Tip: leave HREF as <code className="px-1 py-0.5 rounded bg-secondary/60">#</code> for items that only open a dropdown.
        </p>
        <div className="space-y-4">
          {form.links.map((l, i) => (
            <div key={i} className="p-4 rounded-xl bg-background/40 border border-border/50">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr_auto] gap-3 items-end">
                <Field label="LABEL"><Input value={l.label} onChange={(e) => updateLink(i, { label: e.target.value })} /></Field>
                <Field label="HREF"><Input value={l.href} onChange={(e) => updateLink(i, { href: e.target.value })} /></Field>
                <button onClick={() => setForm({ ...form, links: form.links.filter((_, j) => j !== i) })}
                  className="w-10 h-10 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
              </div>

              <div className="mt-4 pl-4 border-l-2 border-primary/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-mono-cyber tracking-widest text-muted-foreground">
                    DROPDOWN ITEMS ({l.children?.length ?? 0})
                  </div>
                  <button
                    onClick={() => addChild(i)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary text-xs hover:bg-secondary/70"
                  >
                    <Plus className="w-3 h-3" /> Add sub-link
                  </button>
                </div>
                <div className="space-y-2">
                  {(l.children ?? []).map((c, j) => (
                    <div key={j} className="grid grid-cols-[auto_1fr_2fr_auto] gap-2 items-end">
                      <ChevronRight className="w-4 h-4 text-muted-foreground mb-2.5" />
                      <Field label="LABEL"><Input value={c.label} onChange={(e) => updateChild(i, j, { label: e.target.value })} /></Field>
                      <Field label="HREF"><Input value={c.href} onChange={(e) => updateChild(i, j, { href: e.target.value })} /></Field>
                      <button onClick={() => removeChild(i, j)}
                        className="w-9 h-9 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </AdminLayout>
  );
};

export default NavbarAdmin;

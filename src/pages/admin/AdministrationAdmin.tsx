import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

interface Meta {
  eyebrow: string;
  title_line1: string;
  title_line2: string;
  description: string;
  faculty_eyebrow?: string;
  faculty_title_line1?: string;
  faculty_title_line2?: string;
  faculty_description?: string;
}

const AdministrationAdmin = () => {
  const { data: meta } = useSiteContent<Meta>("administration");
  const saveMeta = useSaveSiteContent("administration");
  const [form, setForm] = useState<Meta | null>(null);
  const qc = useQueryClient();

  useEffect(() => {
    if (meta) setForm(meta);
  }, [meta]);

  const { data: members = [] } = useQuery({
    queryKey: ["administration_members"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("administration_members")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const upsert = useMutation({
    mutationFn: async (m: any) => {
      const { error } = await supabase.from("administration_members").upsert(m);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["administration_members"] });
      toast.success("Saved");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("administration_members").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["administration_members"] });
      toast.success("Deleted");
    },
  });

  const add = async (category: "leadership" | "faculty") => {
    const { error } = await supabase.from("administration_members").insert({
      name: "New Member",
      post: category === "leadership" ? "Vice Chancellor" : "Faculty Coordinator",
      message: "",
      category,
      sort_order: members.filter((m: any) => (m.category ?? "leadership") === category).length + 1,
    });
    if (error) toast.error(error.message);
    else qc.invalidateQueries({ queryKey: ["administration_members"] });
  };

  const leadership = members.filter((m: any) => (m.category ?? "leadership") === "leadership");
  const faculty = members.filter((m: any) => m.category === "faculty");

  return (
    <AdminLayout>
      <PageHeader
        title="Administration"
        description="Faculty / leadership cards with their post and message."
      />

      {form && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Section Headings</h2>
            <button
              onClick={() => saveMeta.mutate(form)}
              disabled={saveMeta.isPending}
              className="btn-cyber !py-2 !px-4 text-sm"
            >
              <Save className="w-4 h-4" /> Save headings
            </button>
          </div>

          <h3 className="text-sm font-mono-cyber tracking-wider text-primary-glow mb-3">
            // LEADERSHIP HEADING
          </h3>
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <Field label="EYEBROW">
              <Input value={form.eyebrow} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} />
            </Field>
            <Field label="TITLE LINE 1">
              <Input value={form.title_line1} onChange={(e) => setForm({ ...form, title_line1: e.target.value })} />
            </Field>
            <Field label="TITLE LINE 2 (gradient)">
              <Input value={form.title_line2} onChange={(e) => setForm({ ...form, title_line2: e.target.value })} />
            </Field>
            <Field label="DESCRIPTION">
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>
          </div>

          <h3 className="text-sm font-mono-cyber tracking-wider text-primary-glow mb-3 pt-4 border-t border-border/40">
            // FACULTY COORDINATORS HEADING
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="EYEBROW">
              <Input
                value={form.faculty_eyebrow ?? ""}
                onChange={(e) => setForm({ ...form, faculty_eyebrow: e.target.value })}
                placeholder="// FACULTY COORDINATORS"
              />
            </Field>
            <Field label="TITLE LINE 1">
              <Input
                value={form.faculty_title_line1 ?? ""}
                onChange={(e) => setForm({ ...form, faculty_title_line1: e.target.value })}
                placeholder="Meet the"
              />
            </Field>
            <Field label="TITLE LINE 2 (gradient)">
              <Input
                value={form.faculty_title_line2 ?? ""}
                onChange={(e) => setForm({ ...form, faculty_title_line2: e.target.value })}
                placeholder="Architects"
              />
            </Field>
            <Field label="DESCRIPTION">
              <Textarea
                rows={3}
                value={form.faculty_description ?? ""}
                onChange={(e) => setForm({ ...form, faculty_description: e.target.value })}
                placeholder="The mentors guiding our cyber security community."
              />
            </Field>
          </div>
        </Card>
      )}

      <Card className="mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold">Leadership ({leadership.length})</h2>
          <button onClick={() => add("leadership")} className="btn-cyber !py-2 !px-4 text-sm">
            <Plus className="w-4 h-4" /> Add Leader
          </button>
        </div>

        <div className="space-y-4">
          {leadership.map((m: any) => (
            <MemberRow
              key={m.id}
              member={m}
              onSave={(v) => upsert.mutate(v)}
              onDelete={() => remove.mutate(m.id)}
            />
          ))}
          {leadership.length === 0 && (
            <p className="text-sm text-muted-foreground">No leadership members yet.</p>
          )}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold">Faculty Coordinators ({faculty.length})</h2>
          <button onClick={() => add("faculty")} className="btn-cyber !py-2 !px-4 text-sm">
            <Plus className="w-4 h-4" /> Add Coordinator
          </button>
        </div>

        <div className="space-y-4">
          {faculty.map((m: any) => (
            <MemberRow
              key={m.id}
              member={m}
              onSave={(v) => upsert.mutate(v)}
              onDelete={() => remove.mutate(m.id)}
            />
          ))}
          {faculty.length === 0 && (
            <p className="text-sm text-muted-foreground">No faculty coordinators yet.</p>
          )}
        </div>
      </Card>
    </AdminLayout>
  );
};

const MemberRow = ({ member, onSave, onDelete }: any) => {
  const [m, setM] = useState(member);
  useEffect(() => setM(member), [member]);
  return (
    <div className="p-4 rounded-xl bg-background/40 border border-border/50">
      <div className="grid md:grid-cols-[160px_1fr] gap-5">
        <ImageUpload
          value={m.photo_url}
          onChange={(url) => setM({ ...m, photo_url: url })}
          folder="administration"
        />
        <div className="space-y-3">
          <div className="grid md:grid-cols-2 gap-3">
            <Field label="NAME">
              <Input value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} />
            </Field>
            <Field label="POST / TITLE">
              <Input
                value={m.post}
                onChange={(e) => setM({ ...m, post: e.target.value })}
                placeholder="Vice Chancellor"
              />
            </Field>
          </div>
          <Field label="MESSAGE">
            <Textarea
              rows={4}
              value={m.message ?? ""}
              onChange={(e) => setM({ ...m, message: e.target.value })}
              placeholder="Vice Chancellor's message…"
            />
          </Field>
          <div className="flex items-center gap-3">
            <Field label="CATEGORY">
              <select
                value={m.category ?? "leadership"}
                onChange={(e) => setM({ ...m, category: e.target.value })}
                className="h-10 px-3 rounded-lg bg-background/60 border border-border/60 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <option value="leadership">Leadership</option>
                <option value="faculty">Faculty Coordinator</option>
              </select>
            </Field>
            <Field label="SORT">
              <Input
                type="number"
                className="!w-24"
                value={m.sort_order}
                onChange={(e) => setM({ ...m, sort_order: +e.target.value })}
              />
            </Field>
            <div className="flex gap-2 ml-auto">
              <button
                onClick={() => onSave(m)}
                className="px-3 py-2 rounded-lg bg-primary/20 text-primary-glow hover:bg-primary/30 text-sm inline-flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save
              </button>
              <button
                onClick={onDelete}
                className="px-3 py-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdministrationAdmin;

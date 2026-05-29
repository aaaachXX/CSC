import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { SignedImage } from "@/lib/signedImage";
import { Plus, Trash2, Save, User } from "lucide-react";
import { toast } from "sonner";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";

interface SectionMeta { eyebrow: string; title_line1: string; title_line2: string; description: string; }
interface CtaMeta { title: string; description: string; cta_label: string; cta_href: string; note: string; status: "open" | "closed"; }

const TeamAdmin = () => {
  const { data: meta } = useSiteContent<SectionMeta>("team_section");
  const saveMeta = useSaveSiteContent("team_section");
  const [secForm, setSecForm] = useState<SectionMeta | null>(null);
  useEffect(() => { if (meta) setSecForm(meta); }, [meta]);

  const { data: cta } = useSiteContent<CtaMeta>("team_cta");
  const saveCta = useSaveSiteContent("team_cta");
  const [ctaForm, setCtaForm] = useState<CtaMeta | null>(null);
  useEffect(() => { if (cta) setCtaForm(cta); }, [cta]);

  const qc = useQueryClient();
  const { data: members = [] } = useQuery({
    queryKey: ["team_members"],
    queryFn: async () => {
      const { data, error } = await supabase.from("team_members").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const save = useMutation({
    mutationFn: async (m: any) => {
      const { error } = await supabase.from("team_members").upsert(m);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["team_members"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("team_members").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["team_members"] }); toast.success("Deleted"); },
  });

  const addMember = async () => {
    const { error } = await supabase.from("team_members").insert({
      name: "New member", role: "Member", sort_order: members.length + 1,
    });
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["team_members"] });
  };

  return (
    <AdminLayout>
      <PageHeader title="Team Members" description="Add, edit, reorder and remove team members." />

      {secForm && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Section heading</h2>
            <button onClick={() => saveMeta.mutate(secForm)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save heading</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="EYEBROW"><Input value={secForm.eyebrow} onChange={(e) => setSecForm({ ...secForm, eyebrow: e.target.value })} /></Field>
            <Field label="TITLE 1"><Input value={secForm.title_line1} onChange={(e) => setSecForm({ ...secForm, title_line1: e.target.value })} /></Field>
            <Field label="TITLE 2"><Input value={secForm.title_line2} onChange={(e) => setSecForm({ ...secForm, title_line2: e.target.value })} /></Field>
            <Field label="DESCRIPTION"><Input value={secForm.description} onChange={(e) => setSecForm({ ...secForm, description: e.target.value })} /></Field>
          </div>
        </Card>
      )}

      {ctaForm && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Bottom CTA ("Ready to Enter the CSC?")</h2>
            <button onClick={() => saveCta.mutate(ctaForm)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save CTA</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="TITLE"><Input value={ctaForm.title} onChange={(e) => setCtaForm({ ...ctaForm, title: e.target.value })} /></Field>
            <Field label="DESCRIPTION"><Input value={ctaForm.description} onChange={(e) => setCtaForm({ ...ctaForm, description: e.target.value })} /></Field>
            <Field label="BUTTON LABEL"><Input value={ctaForm.cta_label} onChange={(e) => setCtaForm({ ...ctaForm, cta_label: e.target.value })} /></Field>
            <Field label="BUTTON LINK"><Input value={ctaForm.cta_href} onChange={(e) => setCtaForm({ ...ctaForm, cta_href: e.target.value })} placeholder="https://… or #" /></Field>
            <Field label="REGISTRATION STATUS" hint="When closed, the button is disabled and a red status badge is shown.">
              <div className="flex gap-2">
                {(["open", "closed"] as const).map((s) => {
                  const active = (ctaForm.status ?? "closed") === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setCtaForm({ ...ctaForm, status: s })}
                      className={`flex-1 px-4 py-2.5 rounded-xl border text-sm font-semibold capitalize transition-all inline-flex items-center justify-center gap-2 ${
                        active
                          ? s === "open"
                            ? "bg-primary/15 border-primary text-primary"
                            : "bg-destructive/15 border-destructive text-destructive"
                          : "bg-background/60 border-border text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${s === "open" ? "bg-primary" : "bg-destructive"}`} />
                      {s}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="STATUS BADGE TEXT" hint="Shown when status is 'closed', e.g. 'Registrations closed'."><Input value={ctaForm.note} onChange={(e) => setCtaForm({ ...ctaForm, note: e.target.value })} /></Field>
          </div>
        </Card>
      )}

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold">Members ({members.length})</h2>
        <button onClick={addMember} className="btn-cyber !py-2 !px-4 text-sm"><Plus className="w-4 h-4" />Add Member</button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {members.map((m: any) => (
          <MemberCard key={m.id} member={m} onSave={(v) => save.mutate(v)} onDelete={() => del.mutate(m.id)} />
        ))}
      </div>
    </AdminLayout>
  );
};

const MemberCard = ({ member, onSave, onDelete }: any) => {
  const [m, setM] = useState(member);
  useEffect(() => setM(member), [member]);
  return (
    <Card>
      <div className="flex gap-4 mb-4">
        <div className="shrink-0">
          {m.photo_url ? (
            <SignedImage src={m.photo_url} alt={m.name} className="w-20 h-20 rounded-full object-cover border border-border" />
          ) : (
            <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center"><User className="w-8 h-8 text-muted-foreground" /></div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">{m.name || "(no name)"}</div>
          <div className="text-xs text-muted-foreground">{m.role}</div>
        </div>
      </div>
      <div className="space-y-3">
        <Field label="NAME"><Input value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} /></Field>
        <Field label="ROLE"><Input value={m.role} onChange={(e) => setM({ ...m, role: e.target.value })} /></Field>
        <Field label="LINKEDIN URL"><Input value={m.linkedin_url ?? ""} onChange={(e) => setM({ ...m, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/…" /></Field>
        <Field label="SORT ORDER"><Input type="number" value={m.sort_order} onChange={(e) => setM({ ...m, sort_order: +e.target.value })} /></Field>
        <Field label="PHOTO">
          <ImageUpload folder="team" value={m.photo_url} onChange={(url) => setM({ ...m, photo_url: url })} />
        </Field>
      </div>
      <div className="flex gap-2 mt-5 pt-5 border-t border-border/50">
        <button onClick={() => onSave(m)} className="btn-cyber !py-2 !px-4 text-sm flex-1 justify-center"><Save className="w-4 h-4" />Save</button>
        <button onClick={onDelete} className="px-4 py-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></button>
      </div>
    </Card>
  );
};

export default TeamAdmin;

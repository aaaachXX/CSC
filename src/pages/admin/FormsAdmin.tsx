import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useState } from "react";
import { Save, Plus, X } from "lucide-react";
import type { PublicFormConfig, CustomField } from "@/components/PublicForm";
import { CustomFieldsEditor } from "@/components/admin/CustomFieldsEditor";

const FormsAdmin = () => {
  return (
    <AdminLayout>
      <PageHeader title="Form Templates" description="Edit the public registration form (/register) and the join-team form (/joinus)." />
      <FormEditor storageKey="register_form" title="Register form (/register)" />
      <div className="h-6" />
      <FormEditor storageKey="joinus_form" title="Join CSC Team form (/joinus)" />
    </AdminLayout>
  );
};

const FormEditor = ({ storageKey, title }: { storageKey: string; title: string }) => {
  const { data } = useSiteContent<PublicFormConfig>(storageKey);
  const save = useSaveSiteContent(storageKey);
  const [form, setForm] = useState<PublicFormConfig | null>(null);
  const [newInterest, setNewInterest] = useState("");

  useEffect(() => { if (data) setForm(data); }, [data]);

  if (!form) return <Card>Loading…</Card>;

  const update = (patch: Partial<PublicFormConfig>) => setForm({ ...form, ...patch });

  const addInterest = () => {
    const v = newInterest.trim();
    if (!v) return;
    update({ interests: [...(form.interests ?? []), v] });
    setNewInterest("");
  };

  const removeInterest = (i: number) =>
    update({ interests: (form.interests ?? []).filter((_, idx) => idx !== i) });

  return (
    <Card>
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-lg">{title}</h2>
        <button onClick={() => save.mutate(form)} className="btn-cyber !py-2 !px-4 text-sm">
          <Save className="w-4 h-4" />Save
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Field label="EYEBROW">
          <Input value={form.eyebrow ?? ""} onChange={(e) => update({ eyebrow: e.target.value })} />
        </Field>
        <Field label="SUBMIT BUTTON LABEL">
          <Input value={form.submit_label ?? ""} onChange={(e) => update({ submit_label: e.target.value })} />
        </Field>
        <Field label="TITLE LINE 1">
          <Input value={form.title_line1 ?? ""} onChange={(e) => update({ title_line1: e.target.value })} />
        </Field>
        <Field label="TITLE LINE 2 (gradient)">
          <Input value={form.title_line2 ?? ""} onChange={(e) => update({ title_line2: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <Field label="DESCRIPTION">
            <Textarea rows={2} value={form.description ?? ""} onChange={(e) => update({ description: e.target.value })} />
          </Field>
        </div>

        <Field label="SUCCESS TITLE">
          <Input value={form.success_title ?? ""} onChange={(e) => update({ success_title: e.target.value })} />
        </Field>
        <Field label="FOOTER NOTE">
          <Input value={form.footer_note ?? ""} onChange={(e) => update({ footer_note: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <Field label="SUCCESS MESSAGE">
            <Textarea rows={2} value={form.success_message ?? ""} onChange={(e) => update({ success_message: e.target.value })} />
          </Field>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border/50">
        <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">Optional fields</h3>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
          {([
            ["show_college", "College"],
            ["show_branch", "Branch"],
            ["show_year", "Year of study"],
            ["show_interest", "Interest chips"],
            ["show_message", "Message textarea"],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-background/60 border border-border cursor-pointer">
              <input
                type="checkbox"
                checked={form[key] !== false}
                onChange={(e) => update({ [key]: e.target.checked } as any)}
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-border/50">
        <Field label="INTEREST FIELD LABEL">
          <Input value={form.interest_label ?? ""} onChange={(e) => update({ interest_label: e.target.value })} />
        </Field>
        <div className="mt-3">
          <div className="text-xs uppercase tracking-widest text-muted-foreground font-mono-cyber mb-2">Interest options</div>
          <div className="flex flex-wrap gap-2 mb-3">
            {(form.interests ?? []).map((i, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-sm">
                {i}
                <button onClick={() => removeInterest(idx)} className="text-muted-foreground hover:text-destructive">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {(form.interests ?? []).length === 0 && (
              <span className="text-xs text-muted-foreground">No options yet.</span>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addInterest(); } }}
              placeholder="Add new interest option…"
            />
            <button type="button" onClick={addInterest} className="px-4 rounded-xl bg-secondary hover:bg-secondary/70 inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" />Add
            </button>
          </div>
        </div>
      </div>

      <CustomFieldsEditor
        value={form.custom_fields ?? []}
        onChange={(custom_fields: CustomField[]) => update({ custom_fields })}
      />

      <div className="mt-6 pt-6 border-t border-border/50">
        <Field label="FORM STATUS" hint="When closed, the form is hidden and the closed message is shown.">
          <div className="flex gap-2">
            {(["open", "closed"] as const).map((s) => {
              const active = (form.status ?? "open") === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => update({ status: s })}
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
        <Field label="CLOSED MESSAGE" hint="Shown when status is 'closed'.">
          <Textarea rows={2} value={form.closed_message ?? ""} onChange={(e) => update({ closed_message: e.target.value })} />
        </Field>
      </div>
    </Card>
  );
};

export default FormsAdmin;

import { Field, Input } from "@/components/admin/ui";
import type { CustomField, CustomFieldType } from "@/components/PublicForm";
import { Plus, Trash2, GripVertical, ChevronUp, ChevronDown, X } from "lucide-react";
import { useState } from "react";

const TYPE_LABELS: Record<CustomFieldType, string> = {
  text: "Short text",
  textarea: "Long text",
  dropdown: "Dropdown",
  single: "Single choice (chips)",
  multi: "Multi-select (chips)",
  checkbox: "Checkbox",
};

const HAS_OPTIONS: CustomFieldType[] = ["dropdown", "single", "multi"];

const newField = (): CustomField => ({
  id: crypto.randomUUID().slice(0, 8),
  type: "text",
  label: "New question",
  placeholder: "",
  required: false,
  options: [],
});

export const CustomFieldsEditor = ({
  value,
  onChange,
}: {
  value: CustomField[];
  onChange: (next: CustomField[]) => void;
}) => {
  const fields = value ?? [];

  const update = (i: number, patch: Partial<CustomField>) => {
    const next = [...fields];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };

  const remove = (i: number) => onChange(fields.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= fields.length) return;
    const next = [...fields];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const add = () => onChange([...fields, newField()]);

  return (
    <div className="mt-6 pt-6 border-t border-border/50">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
            Custom questions
          </h3>
          <p className="text-xs text-muted-foreground/70 mt-1">
            Add extra fields shown after the standard ones. Answers are saved on each submission.
          </p>
        </div>
        <button
          type="button"
          onClick={add}
          className="px-3 py-2 rounded-xl bg-primary/15 border border-primary/30 text-primary text-sm inline-flex items-center gap-1.5 hover:bg-primary/25"
        >
          <Plus className="w-4 h-4" /> Add question
        </button>
      </div>

      {fields.length === 0 ? (
        <div className="text-sm text-muted-foreground text-center py-6 rounded-xl border border-dashed border-border">
          No custom questions yet.
        </div>
      ) : (
        <div className="space-y-4">
          {fields.map((f, i) => (
            <FieldEditor
              key={f.id}
              field={f}
              index={i}
              total={fields.length}
              onUpdate={(patch) => update(i, patch)}
              onRemove={() => remove(i)}
              onMoveUp={() => move(i, -1)}
              onMoveDown={() => move(i, 1)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const FieldEditor = ({
  field,
  index,
  total,
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  field: CustomField;
  index: number;
  total: number;
  onUpdate: (patch: Partial<CustomField>) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) => {
  const [newOpt, setNewOpt] = useState("");
  const showOptions = HAS_OPTIONS.includes(field.type);

  const addOpt = () => {
    const v = newOpt.trim();
    if (!v) return;
    onUpdate({ options: [...(field.options ?? []), v] });
    setNewOpt("");
  };
  const removeOpt = (i: number) =>
    onUpdate({ options: (field.options ?? []).filter((_, idx) => idx !== i) });

  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4">
      <div className="flex items-start gap-2 mb-4">
        <div className="flex flex-col gap-1 pt-1">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0}
            className="p-1 rounded hover:bg-secondary/60 disabled:opacity-30"
            title="Move up"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <GripVertical className="w-3.5 h-3.5 text-muted-foreground mx-auto" />
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === total - 1}
            className="p-1 rounded hover:bg-secondary/60 disabled:opacity-30"
            title="Move down"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 grid md:grid-cols-2 gap-3">
          <Field label="LABEL">
            <Input
              value={field.label}
              onChange={(e) => onUpdate({ label: e.target.value })}
              placeholder="What's your question?"
            />
          </Field>
          <Field label="TYPE">
            <select
              value={field.type}
              onChange={(e) => {
                const type = e.target.value as CustomFieldType;
                onUpdate({
                  type,
                  options: HAS_OPTIONS.includes(type) ? field.options ?? [] : [],
                });
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {(Object.keys(TYPE_LABELS) as CustomFieldType[]).map((t) => (
                <option key={t} value={t}>{TYPE_LABELS[t]}</option>
              ))}
            </select>
          </Field>
          {field.type !== "checkbox" && (
            <Field label="PLACEHOLDER (OPTIONAL)">
              <Input
                value={field.placeholder ?? ""}
                onChange={(e) => onUpdate({ placeholder: e.target.value })}
                placeholder="Hint shown inside the input"
              />
            </Field>
          )}
          <Field label="REQUIRED">
            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-background/60 border border-border cursor-pointer">
              <input
                type="checkbox"
                checked={!!field.required}
                onChange={(e) => onUpdate({ required: e.target.checked })}
              />
              <span className="text-sm">Mark this field required</span>
            </label>
          </Field>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="p-2 rounded-lg text-destructive hover:bg-destructive/10"
          title="Delete field"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {showOptions && (
        <div className="ml-6 pl-4 border-l border-border/60">
          <div className="text-xs uppercase tracking-widest text-muted-foreground font-mono-cyber mb-2">
            Options
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {(field.options ?? []).map((o, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-sm">
                {o}
                <button type="button" onClick={() => removeOpt(idx)} className="text-muted-foreground hover:text-destructive">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {(field.options ?? []).length === 0 && (
              <span className="text-xs text-muted-foreground">No options yet.</span>
            )}
          </div>
          <div className="flex gap-2">
            <Input
              value={newOpt}
              onChange={(e) => setNewOpt(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addOpt(); } }}
              placeholder="Add option…"
            />
            <button type="button" onClick={addOpt} className="px-4 rounded-xl bg-secondary hover:bg-secondary/70 inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Save, Upload, FileText, Video, Link as LinkIcon, File as FileIcon, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";

const sb = supabase as any;

type Resource = {
  id: string;
  title: string;
  description: string;
  type: "note" | "video" | "pdf" | "file" | "link";
  category: string;
  file_path: string | null;
  url: string | null;
  sort_order: number;
  published: boolean;
};

const TYPE_META: Record<Resource["type"], { icon: any; label: string; accent: string }> = {
  note: { icon: FileText, label: "Note", accent: "text-emerald-300" },
  video: { icon: Video, label: "Video", accent: "text-rose-300" },
  pdf: { icon: FileText, label: "PDF", accent: "text-amber-300" },
  file: { icon: FileIcon, label: "File", accent: "text-sky-300" },
  link: { icon: LinkIcon, label: "Link", accent: "text-violet-300" },
};

const useSignedUrl = (path: string | null) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (!path) { setUrl(null); return; }
    sb.storage.from("resources").createSignedUrl(path, 3600).then(({ data }: any) => {
      if (!cancelled) setUrl(data?.signedUrl ?? null);
    });
    return () => { cancelled = true; };
  }, [path]);
  return url;
};

const ResourcesAdmin = () => {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["resources-admin"],
    queryFn: async (): Promise<Resource[]> => {
      const { data, error } = await sb.from("resources").select("*").order("sort_order").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const save = useMutation({
    mutationFn: async (it: Resource) => {
      const { error } = await sb.from("resources").upsert(it);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["resources-admin"] }); toast.success("Saved"); },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (it: Resource) => {
      if (it.file_path) await sb.storage.from("resources").remove([it.file_path]);
      const { error } = await sb.from("resources").delete().eq("id", it.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["resources-admin"] }); toast.success("Deleted"); },
  });

  const add = async () => {
    const { error } = await sb.from("resources").insert({
      title: "New resource",
      type: "note",
      category: "general",
      sort_order: items.length + 1,
    });
    if (error) toast.error(error.message);
    else qc.invalidateQueries({ queryKey: ["resources-admin"] });
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Resources"
        description="Publish notes, PDFs, videos and external links for approved students. Files are stored privately and served via signed URLs."
      />
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold">All resources ({items.length})</h2>
        <button onClick={add} className="btn-cyber !py-2 !px-4 text-sm"><Plus className="w-4 h-4" />Add</button>
      </div>
      <div className="space-y-3">
        {items.map((it) => (
          <Row key={it.id} item={it} onSave={save.mutate} onDelete={() => del.mutate(it)} />
        ))}
        {items.length === 0 && (
          <Card><div className="text-sm text-muted-foreground">No resources yet. Click <strong>Add</strong> to create one.</div></Card>
        )}
      </div>
    </AdminLayout>
  );
};

const Row = ({ item, onSave, onDelete }: { item: Resource; onSave: (r: Resource) => void; onDelete: () => void }) => {
  const [it, setIt] = useState<Resource>(item);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => setIt(item), [item]);

  const Icon = TYPE_META[it.type]?.icon ?? FileIcon;
  const fileUrl = useSignedUrl(it.file_path);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "bin";
      const key = `${it.id}/${Date.now()}.${ext}`;
      // remove previous file if any
      if (it.file_path) await sb.storage.from("resources").remove([it.file_path]);
      const { error } = await sb.storage.from("resources").upload(key, file, {
        cacheControl: "3600",
        upsert: true,
        contentType: file.type || undefined,
      });
      if (error) throw error;

      // auto-detect type from extension if user left default
      const guessedType: Resource["type"] =
        /\.pdf$/i.test(file.name) ? "pdf" :
        /\.(mp4|webm|mov|m4v)$/i.test(file.name) ? "video" :
        it.type === "note" ? "file" : it.type;

      const next = { ...it, file_path: key, type: guessedType };
      setIt(next);
      onSave(next);
    } catch (err: any) {
      toast.error(err.message ?? "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Card>
      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 ${TYPE_META[it.type]?.accent ?? ""}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <Field label="TITLE"><Input value={it.title} onChange={(e) => setIt({ ...it, title: e.target.value })} /></Field>
          </div>
        </div>

        <Field label="DESCRIPTION">
          <Textarea rows={2} value={it.description ?? ""} onChange={(e) => setIt({ ...it, description: e.target.value })} />
        </Field>

        <div className="grid md:grid-cols-3 gap-3">
          <Field label="TYPE">
            <select
              value={it.type}
              onChange={(e) => setIt({ ...it, type: e.target.value as Resource["type"] })}
              className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm"
            >
              {Object.entries(TYPE_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </Field>
          <Field label="CATEGORY">
            <Input value={it.category} onChange={(e) => setIt({ ...it, category: e.target.value })} placeholder="cybersecurity, web, linux…" />
          </Field>
          <Field label="ORDER">
            <Input type="number" value={it.sort_order} onChange={(e) => setIt({ ...it, sort_order: +e.target.value })} />
          </Field>
        </div>

        <Field label={it.type === "link" || it.type === "video" ? "URL (required for link/external video)" : "EXTERNAL URL (optional)"}>
          <Input
            value={it.url ?? ""}
            onChange={(e) => setIt({ ...it, url: e.target.value })}
            placeholder="https://… (YouTube link, article, etc.)"
          />
        </Field>

        <div className="rounded-xl border border-dashed border-border p-4 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-sm hover:bg-secondary/70"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            {uploading ? "Uploading…" : it.file_path ? "Replace file" : "Upload file"}
          </button>
          <input ref={fileRef} type="file" hidden onChange={handleUpload} />
          {fileUrl && (
            <a href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline truncate">
              <ExternalLink className="w-3 h-3" />{it.file_path}
            </a>
          )}
          {!fileUrl && <span className="text-xs text-muted-foreground">No file attached</span>}
        </div>

        <div className="flex gap-3 items-center flex-wrap pt-2 border-t border-border/60">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!it.published} onChange={(e) => setIt({ ...it, published: e.target.checked })} />
            Published
          </label>
          <div className="flex gap-2 ml-auto">
            <button onClick={() => onSave(it)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save</button>
            <button onClick={onDelete} className="px-3 py-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20" aria-label="Delete">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ResourcesAdmin;

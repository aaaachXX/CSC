import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Upload, Download, Award } from "lucide-react";
import { toast } from "sonner";

const sb = supabase as any;

const CertificatesAdmin = () => {
  const qc = useQueryClient();
  const [studentId, setStudentId] = useState<string>("");

  const { data: students = [] } = useQuery({
    queryKey: ["approved-students"],
    queryFn: async () => {
      const { data, error } = await sb
        .from("student_profiles")
        .select("user_id, full_name, email")
        .eq("status", "approved")
        .order("full_name");
      if (error) throw error;
      return data;
    },
  });

  const { data: certs = [] } = useQuery({
    queryKey: ["certificates", studentId],
    enabled: !!studentId,
    queryFn: async () => {
      const { data, error } = await sb
        .from("certificates")
        .select("*")
        .eq("user_id", studentId)
        .order("issued_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const [form, setForm] = useState({ title: "", description: "", file: null as File | null });
  const [uploading, setUploading] = useState(false);

  const upload = async () => {
    if (!studentId || !form.file || !form.title.trim()) {
      toast.error("Pick a student, title, and file");
      return;
    }
    setUploading(true);
    const ext = form.file.name.split(".").pop();
    const path = `${studentId}/${crypto.randomUUID()}.${ext}`;
    const up = await sb.storage.from("certificates").upload(path, form.file, { upsert: false });
    if (up.error) { toast.error(up.error.message); setUploading(false); return; }
    const ins = await sb.from("certificates").insert({
      user_id: studentId, title: form.title, description: form.description, file_path: path,
    });
    setUploading(false);
    if (ins.error) { toast.error(ins.error.message); return; }
    toast.success("Certificate uploaded");
    setForm({ title: "", description: "", file: null });
    qc.invalidateQueries({ queryKey: ["certificates", studentId] });
  };

  const del = useMutation({
    mutationFn: async (c: any) => {
      await sb.storage.from("certificates").remove([c.file_path]);
      const { error } = await sb.from("certificates").delete().eq("id", c.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["certificates", studentId] }); toast.success("Removed"); },
    onError: (e: any) => toast.error(e.message),
  });

  const download = async (c: any) => {
    const { data, error } = await sb.storage.from("certificates").createSignedUrl(c.file_path, 60);
    if (error) { toast.error(error.message); return; }
    window.open(data.signedUrl, "_blank");
  };

  return (
    <AdminLayout>
      <PageHeader title="Certificates" description="Issue downloadable certificates to approved students." />

      <Card className="mb-6">
        <Field label="STUDENT">
          <select value={studentId} onChange={(e) => setStudentId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border text-sm">
            <option value="">— Select student —</option>
            {students.map((s: any) => <option key={s.user_id} value={s.user_id}>{s.full_name || s.email} ({s.email})</option>)}
          </select>
        </Field>
      </Card>

      {studentId && (
        <>
          <Card className="mb-6">
            <h3 className="font-semibold mb-3 inline-flex items-center gap-2"><Plus className="w-4 h-4" />Upload new certificate</h3>
            <div className="space-y-3">
              <Field label="TITLE"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Certificate of Participation" /></Field>
              <Field label="DESCRIPTION"><Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
              <Field label="FILE (PDF / IMAGE)"><Input type="file" accept=".pdf,image/*" onChange={(e) => setForm({ ...form, file: e.target.files?.[0] ?? null })} /></Field>
              <button onClick={upload} disabled={uploading} className="btn-cyber !py-2 !px-4 text-sm"><Upload className="w-4 h-4" />{uploading ? "Uploading..." : "Upload"}</button>
            </div>
          </Card>

          <h2 className="font-semibold mb-3">Issued ({certs.length})</h2>
          <div className="space-y-2">
            {certs.length === 0 && <p className="text-sm text-muted-foreground">No certificates issued yet.</p>}
            {certs.map((c: any) => (
              <Card key={c.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium inline-flex items-center gap-2"><Award className="w-4 h-4 text-primary" />{c.title}</p>
                    {c.description && <p className="text-sm text-muted-foreground mt-1">{c.description}</p>}
                    <p className="text-xs text-muted-foreground mt-1">Issued {new Date(c.issued_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => download(c)} className="btn-cyber !py-2 !px-3 text-sm"><Download className="w-4 h-4" /></button>
                    <button onClick={() => del.mutate(c)} className="px-3 py-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default CertificatesAdmin;

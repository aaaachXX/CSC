import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Card, Input, Field } from "@/components/admin/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Check,
  X,
  Pause,
  Play,
  Trash2,
  Search,
  GraduationCap,
  Save,
  ChevronDown,
  KeyRound,
} from "lucide-react";

type Status = "pending" | "approved" | "suspended" | "rejected";

type Student = {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  college: string | null;
  branch: string | null;
  year: string | null;
  status: Status;
  created_at: string;
};

const STATUS_STYLES: Record<Status, string> = {
  pending: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
  approved: "bg-green-500/15 text-green-300 border-green-500/30",
  suspended: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  rejected: "bg-red-500/15 text-red-300 border-red-500/30",
};

const StudentsAdmin = () => {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [editing, setEditing] = useState<string | null>(null);

  const { data: students, isLoading } = useQuery({
    queryKey: ["admin_students"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Student[];
    },
  });

  const filtered = (students ?? []).filter((s) => {
    if (filter !== "all" && s.status !== filter) return false;
    if (!q.trim()) return true;
    const t = q.toLowerCase();
    return [s.full_name, s.email, s.phone, s.college, s.branch]
      .filter(Boolean)
      .some((v) => v!.toLowerCase().includes(t));
  });

  const updateStudent = async (id: string, patch: Partial<Student>): Promise<void> => {
    const { error } = await supabase.from("student_profiles").update(patch).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Updated");
    qc.invalidateQueries({ queryKey: ["admin_students"] });
  };

  const removeStudent = async (id: string, name?: string | null): Promise<void> => {
    if (!confirm(`Delete student profile for ${name || "this user"}? This removes their dashboard access.`)) return;
    const { error } = await supabase.from("student_profiles").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["admin_students"] });
  };

  const resetPassword = async (userId: string, name?: string | null): Promise<void> => {
    const pw = prompt(`Set a new password for ${name || "this student"} (min 8 chars):`);
    if (!pw) return;
    if (pw.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    const { error } = await supabase.functions.invoke("admin-reset-password", {
      body: { user_id: userId, password: pw },
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated");
  };

  const counts = {
    all: students?.length ?? 0,
    pending: students?.filter((s) => s.status === "pending").length ?? 0,
    approved: students?.filter((s) => s.status === "approved").length ?? 0,
    suspended: students?.filter((s) => s.status === "suspended").length ?? 0,
    rejected: students?.filter((s) => s.status === "rejected").length ?? 0,
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Students"
        description="Approve signups, edit profiles, suspend or remove access."
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {(["all", "pending", "approved", "suspended", "rejected"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono-cyber tracking-widest uppercase border transition-colors ${
              filter === k
                ? "bg-gradient-primary text-primary-foreground border-transparent shadow-glow"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {k} <span className="opacity-60">({counts[k]})</span>
          </button>
        ))}
        <div className="ml-auto relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, email, phone..."
            className="!pl-9 w-72"
          />
        </div>
      </div>

      {isLoading ? (
        <Card>Loading students...</Card>
      ) : filtered.length === 0 ? (
        <Card className="text-center text-muted-foreground py-12">
          <GraduationCap className="w-8 h-8 mx-auto mb-3 opacity-60" />
          No students match the current filter.
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => {
            const isOpen = editing === s.id;
            return (
              <Card key={s.id} className="!p-0 overflow-hidden">
                {/* Row */}
                <div className="flex flex-wrap items-center gap-3 p-4">
                  <div className="flex-1 min-w-[220px]">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{s.full_name || "Unnamed student"}</p>
                      <span
                        className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-md border ${STATUS_STYLES[s.status]}`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {s.email} {s.phone ? `· ${s.phone}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {[s.college, s.branch, s.year].filter(Boolean).join(" · ") || "No academic info"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {s.status !== "approved" && (
                      <ActionBtn onClick={() => updateStudent(s.id, { status: "approved" })} icon={Check} label="Approve" tone="success" />
                    )}
                    {s.status === "approved" && (
                      <ActionBtn onClick={() => updateStudent(s.id, { status: "suspended" })} icon={Pause} label="Suspend" tone="warn" />
                    )}
                    {s.status === "suspended" && (
                      <ActionBtn onClick={() => updateStudent(s.id, { status: "approved" })} icon={Play} label="Re-enable" tone="success" />
                    )}
                    {s.status !== "rejected" && s.status !== "approved" && (
                      <ActionBtn onClick={() => updateStudent(s.id, { status: "rejected" })} icon={X} label="Reject" tone="danger" />
                    )}
                    <ActionBtn
                      onClick={() => setEditing(isOpen ? null : s.id)}
                      icon={ChevronDown}
                      label={isOpen ? "Close" : "Edit"}
                    />
                    <ActionBtn
                      onClick={() => resetPassword(s.user_id, s.full_name)}
                      icon={KeyRound}
                      label="Reset password"
                      tone="warn"
                    />
                    <ActionBtn
                      onClick={() => removeStudent(s.id, s.full_name)}
                      icon={Trash2}
                      label="Delete"
                      tone="danger"
                    />
                  </div>
                </div>

                {/* Edit panel */}
                {isOpen && (
                  <EditForm student={s} onSave={(patch) => updateStudent(s.id, patch)} />
                )}
              </Card>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
};

const ActionBtn = ({
  onClick,
  icon: Icon,
  label,
  tone,
}: {
  onClick: () => void;
  icon: any;
  label: string;
  tone?: "success" | "warn" | "danger";
}) => {
  const toneCls =
    tone === "success"
      ? "hover:bg-green-500/10 hover:text-green-300 hover:border-green-500/40"
      : tone === "warn"
      ? "hover:bg-orange-500/10 hover:text-orange-300 hover:border-orange-500/40"
      : tone === "danger"
      ? "hover:bg-red-500/10 hover:text-red-300 hover:border-red-500/40"
      : "hover:bg-secondary/60";
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border border-border transition-colors ${toneCls}`}
    >
      <Icon className="w-3.5 h-3.5" /> {label}
    </button>
  );
};

const EditForm = ({
  student,
  onSave,
}: {
  student: Student;
  onSave: (patch: Partial<Student>) => void | Promise<void>;
}) => {
  const [form, setForm] = useState({
    full_name: student.full_name ?? "",
    phone: student.phone ?? "",
    college: student.college ?? "",
    branch: student.branch ?? "",
    year: student.year ?? "",
    status: student.status,
  });

  return (
    <div className="border-t border-border bg-background/40 p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
      <Field label="Full name">
        <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
      </Field>
      <Field label="Phone">
        <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </Field>
      <Field label="College">
        <Input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
      </Field>
      <Field label="Branch">
        <Input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
      </Field>
      <Field label="Year">
        <Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
      </Field>
      <Field label="Status">
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
          className="w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-primary focus:outline-none"
        >
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="suspended">Suspended</option>
          <option value="rejected">Rejected</option>
        </select>
      </Field>
      <div className="md:col-span-2 flex justify-end">
        <button onClick={() => onSave(form)} className="btn-cyber !py-2">
          <Save className="w-4 h-4" /> Save changes
        </button>
      </div>
    </div>
  );
};

export default StudentsAdmin;

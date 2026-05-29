import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Trash2, Mail, Phone, Building2, GraduationCap, Calendar, Tag, Check, MessageSquare } from "lucide-react";
import { toast } from "sonner";

const RegistrationsAdmin = () => {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["registrations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("registrations")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const markRead = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const { error } = await supabase.from("registrations").update({ is_read }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["registrations"] }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("registrations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["registrations"] });
      toast.success("Deleted");
    },
  });

  const unread = rows.filter((r: any) => !r.is_read).length;

  return (
    <AdminLayout>
      <PageHeader
        title="Registrations"
        description={`${rows.length} total · ${unread} unread`}
      />

      {isLoading ? (
        <Card>Loading…</Card>
      ) : rows.length === 0 ? (
        <Card className="text-center text-muted-foreground py-16">No registrations yet.</Card>
      ) : (
        <div className="space-y-4">
          {rows.map((r: any) => (
            <Card key={r.id} className={!r.is_read ? "ring-1 ring-primary/40" : ""}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-lg truncate">{r.full_name}</h3>
                    {!r.is_read && (
                      <span className="text-[10px] uppercase tracking-widest bg-primary/15 text-primary px-2 py-0.5 rounded-full font-mono-cyber">
                        New
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(r.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => markRead.mutate({ id: r.id, is_read: !r.is_read })}
                    className="px-3 py-1.5 rounded-lg text-xs bg-secondary hover:bg-secondary/70 inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {r.is_read ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Delete this registration?")) del.mutate(r.id);
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs bg-destructive/10 text-destructive hover:bg-destructive/20 inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <InfoRow icon={Mail} label="Email">
                  <a href={`mailto:${r.email}`} className="text-primary hover:underline break-all">{r.email}</a>
                </InfoRow>
                <InfoRow icon={Phone} label="Phone">
                  <a href={`tel:${r.phone}`} className="text-primary hover:underline">{r.phone}</a>
                </InfoRow>
                {r.college && <InfoRow icon={Building2} label="College">{r.college}</InfoRow>}
                {r.branch && <InfoRow icon={GraduationCap} label="Branch">{r.branch}</InfoRow>}
                {r.year && <InfoRow icon={Calendar} label="Year">{r.year}</InfoRow>}
                {r.interest && <InfoRow icon={Tag} label="Interest">{r.interest}</InfoRow>}
              </div>

              {r.message && (
                <div className="mt-4 pt-4 border-t border-border/50">
                  <div className="flex items-center gap-2 text-xs font-mono-cyber text-muted-foreground mb-2">
                    <MessageSquare className="w-3.5 h-3.5" /> MESSAGE
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{r.message}</p>
                </div>
              )}
              <AnswersBlock answers={r.answers} />
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

const AnswersBlock = ({ answers }: { answers: any }) => {
  if (!answers || typeof answers !== "object") return null;
  const entries = Object.entries(answers as Record<string, { label: string; value: any }>);
  if (entries.length === 0) return null;
  return (
    <div className="mt-4 pt-4 border-t border-border/50">
      <div className="text-xs font-mono-cyber text-muted-foreground mb-3">CUSTOM ANSWERS</div>
      <div className="grid sm:grid-cols-2 gap-3 text-sm">
        {entries.map(([id, a]) => (
          <div key={id} className="rounded-xl bg-background/40 border border-border/60 px-3 py-2">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono-cyber mb-1">
              {a?.label ?? id}
            </div>
            <div className="break-words">{formatAnswer(a?.value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const formatAnswer = (v: any): string => {
  if (v === true) return "Yes";
  if (v === false) return "No";
  if (Array.isArray(v)) return v.join(", ");
  if (v == null || v === "") return "—";
  return String(v);
};

const InfoRow = ({ icon: Icon, label, children }: any) => (
  <div className="flex items-start gap-2">
    <Icon className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-mono-cyber">{label}</div>
      <div className="truncate">{children}</div>
    </div>
  </div>
);

export default RegistrationsAdmin;

import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Mail, Trash2, Check, Inbox } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

const ContactsAdmin = () => {
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["contact_submissions"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contact_submissions").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const markRead = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const { error } = await supabase.from("contact_submissions").update({ is_read }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["contact_submissions"] }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["contact_submissions"] }); toast.success("Deleted"); },
  });

  const unread = items.filter((i: any) => !i.is_read).length;

  return (
    <AdminLayout>
      <PageHeader title="Contact Submissions" description={`${items.length} total · ${unread} unread`} />

      {items.length === 0 ? (
        <Card className="text-center py-16">
          <Inbox className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">No submissions yet.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((m: any) => (
            <Card key={m.id} className={!m.is_read ? "border-l-4 !border-l-primary" : ""}>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-semibold">{m.name}</h3>
                    {!m.is_read && <span className="text-[10px] px-2 py-0.5 rounded-full bg-gradient-primary text-primary-foreground font-mono-cyber tracking-widest">NEW</span>}
                    <span className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}</span>
                  </div>
                  <a href={`mailto:${m.email}`} className="text-sm text-primary-glow hover:underline inline-flex items-center gap-1.5 mt-1">
                    <Mail className="w-3 h-3" /> {m.email}
                  </a>
                  <p className="text-sm text-muted-foreground mt-3 whitespace-pre-wrap">{m.message}</p>
                </div>
                <div className="flex md:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => markRead.mutate({ id: m.id, is_read: !m.is_read })}
                    className="px-3 py-2 rounded-xl bg-secondary text-sm hover:bg-secondary/70 inline-flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    {m.is_read ? "Unread" : "Mark read"}
                  </button>
                  <button onClick={() => del.mutate(m.id)} className="px-3 py-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 inline-flex items-center gap-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default ContactsAdmin;

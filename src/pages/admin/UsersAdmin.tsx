import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Card, Input } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useMemo, useState } from "react";
import { Shield, UserCog, Users as UsersIcon, KeyRound, Search, Crown, Check, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { ADMIN_AREAS } from "@/lib/adminAreas";
import { useAuth } from "@/contexts/AuthContext";

type Role = "admin" | "core" | "user";
const ROLE_OPTIONS: Role[] = ["admin", "core", "user"];

type UserRow = {
  user_id: string;
  email: string | null;
  full_name: string | null;
  status: string;
  roles: { role: Role; areas: string[] }[];
};

const UsersAdmin = () => {
  const qc = useQueryClient();
  const { user: me, isAdmin } = useAuth();
  const [q, setQ] = useState("");

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["users-admin"],
    queryFn: async (): Promise<UserRow[]> => {
      const r = await api<{ users: any[] }>("/admin/users");
      return (r.users ?? []).map((u) => ({
        user_id: u.id,
        email: u.email,
        full_name: u.full_name,
        status: u.status ?? "pending",
        roles: (u.roles ?? []) as { role: Role; areas: string[] }[],
      }));
    },
  });

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return rows;
    return rows.filter(
      (r) =>
        (r.email ?? "").toLowerCase().includes(t) ||
        (r.full_name ?? "").toLowerCase().includes(t) ||
        r.roles.some((x) => x.role.includes(t))
    );
  }, [rows, q]);

  const counts = useMemo(() => {
    const c = { admin: 0, core: 0, user: 0 };
    rows.forEach((r) => r.roles.forEach((x) => { if ((c as any)[x.role] !== undefined) (c as any)[x.role]++; }));
    return c;
  }, [rows]);

  const setRole = useMutation({
    mutationFn: async ({ userId, role, areas }: { userId: string; role: Role; areas?: string[] }) => {
      await api(`/admin/users/${encodeURIComponent(userId)}/roles`, {
        method: "PATCH",
        json: { roles: [{ role, areas: areas ?? [] }] },
      });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["users-admin"] }); toast.success("Role updated"); },
    onError: (e: any) => toast.error(e.message),
  });

  const setAreas = useMutation({
    mutationFn: async ({ userId, areas }: { userId: string; areas: string[] }) => {
      await api(`/admin/users/${encodeURIComponent(userId)}/roles`, {
        method: "PATCH",
        json: { roles: [{ role: "core", areas }] },
      });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["users-admin"] }); toast.success("Areas updated"); },
    onError: (e: any) => toast.error(e.message),
  });

  const resetPwd = async (userId: string, email: string | null) => {
    const pw = window.prompt(`Set a new password for ${email ?? userId} (min 8 chars):`);
    if (!pw) return;
    if (pw.length < 8) return toast.error("Password must be at least 8 characters");
    try {
      await api(`/admin/users/${encodeURIComponent(userId)}/password`, {
        method: "PATCH",
        json: { new_password: pw },
      });
      toast.success("Password updated. Share it with the user securely.");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to update password");
    }
  };

  if (!isAdmin) {
    return (
      <AdminLayout>
        <Card><div className="text-sm text-muted-foreground">Only admins can manage users and roles.</div></Card>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader
        title="User Management"
        description="Assign roles (Admin / Core member / Student) and limit Core members to specific admin areas."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard icon={UsersIcon} label="Total users" value={rows.length} />
        <StatCard icon={Crown} label="Admins" value={counts.admin} accent />
        <StatCard icon={Shield} label="Core members" value={counts.core} />
        <StatCard icon={UserCog} label="Students" value={counts.user} />
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search name, email or role" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {rows.length}</span>
      </div>

      <div className="space-y-3">
        {isLoading && <Card><div className="text-sm text-muted-foreground">Loading users…</div></Card>}
        {!isLoading && filtered.map((u) => (
          <UserRowCard
            key={u.user_id}
            row={u}
            isMe={u.user_id === me?.id}
            onRoleChange={(role) => setRole.mutate({ userId: u.user_id, role, areas: role === "core" ? (u.roles.find((r) => r.role === "core")?.areas ?? []) : [] })}
            onAreasChange={(areas) => setAreas.mutate({ userId: u.user_id, areas })}
            onResetPwd={() => resetPwd(u.user_id, u.email)}
          />
        ))}
      </div>
    </AdminLayout>
  );
};

const StatCard = ({ icon: Icon, label, value, accent }: any) => (
  <Card className="!p-4">
    <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono-cyber tracking-widest uppercase">
      <Icon className="w-3.5 h-3.5" />{label}
    </div>
    <div className={`text-2xl font-bold mt-1.5 ${accent ? "text-gradient-primary" : ""}`}>{value}</div>
  </Card>
);

const UserRowCard = ({ row, isMe, onRoleChange, onAreasChange, onResetPwd }: any) => {
  const currentRole: Role = (row.roles[0]?.role as Role) ?? "user";
  const currentAreas: string[] = row.roles.find((r: any) => r.role === "core")?.areas ?? [];

  const toggleArea = (id: string) => {
    const next = currentAreas.includes(id)
      ? currentAreas.filter((x) => x !== id)
      : [...currentAreas, id];
    onAreasChange(next);
  };

  return (
    <Card>
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex-1 min-w-[220px]">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{row.full_name || "—"}</span>
            {isMe && <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary font-mono-cyber">YOU</span>}
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono-cyber uppercase ${
              row.status === "approved" ? "bg-emerald-500/15 text-emerald-400"
                : row.status === "pending" ? "bg-amber-500/15 text-amber-400"
                : "bg-destructive/15 text-destructive"
            }`}>{row.status}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1 font-mono-cyber">{row.email}</div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[10px] font-mono-cyber tracking-widest text-muted-foreground">ROLE</label>
          <select
            value={currentRole}
            disabled={isMe}
            onChange={(e) => onRoleChange(e.target.value as Role)}
            className="px-3 py-1.5 rounded-lg bg-background border border-border text-sm disabled:opacity-50"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>{r === "user" ? "Student" : r === "core" ? "Core member" : "Admin"}</option>
            ))}
          </select>
          {currentRole !== "core" && !isMe && (
            <button
              onClick={() => onRoleChange("core")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 text-primary border border-primary/40 text-xs hover:bg-primary/25"
              title="Promote to Sub-Admin (Core member)"
            >
              <UserPlus className="w-3.5 h-3.5" />Make Sub-Admin
            </button>
          )}
          {currentRole === "core" && !isMe && (
            <button
              onClick={() => onRoleChange("user")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass text-xs hover:bg-secondary/60"
              title="Revoke Sub-Admin access"
            >
              <UserCog className="w-3.5 h-3.5" />Revoke Sub-Admin
            </button>
          )}
          <button
            onClick={onResetPwd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass text-xs hover:bg-secondary/60"
            title="Set a new password for this user"
          >
            <KeyRound className="w-3.5 h-3.5" />Set password
          </button>
        </div>
      </div>

      {currentRole === "core" && (
        <div className="mt-4 pt-4 border-t border-border/60">
          <div className="text-[10px] font-mono-cyber tracking-widest text-muted-foreground mb-2 inline-flex items-center gap-1.5">
            <Shield className="w-3 h-3" />ALLOWED ADMIN AREAS
          </div>
          <div className="flex flex-wrap gap-2">
            <AreaChip active={currentAreas.includes("all")} onClick={() => onAreasChange(currentAreas.includes("all") ? [] : ["all"])}>
              All areas
            </AreaChip>
            {ADMIN_AREAS.filter((a) => a.id !== "users").map((a) => (
              <AreaChip key={a.id} active={currentAreas.includes(a.id) || currentAreas.includes("all")} disabled={currentAreas.includes("all")} onClick={() => toggleArea(a.id)}>
                {a.label}
              </AreaChip>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            Core members only see the sidebar entries for areas they're allowed in. User Management is admin-only.
          </p>
        </div>
      )}
    </Card>
  );
};

const AreaChip = ({ active, disabled, onClick, children }: any) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-colors ${
      active
        ? "bg-primary/15 border-primary/50 text-primary"
        : "bg-secondary/40 border-border text-muted-foreground hover:text-foreground"
    } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
  >
    {active && <Check className="w-3 h-3" />}
    {children}
  </button>
);

export default UsersAdmin;

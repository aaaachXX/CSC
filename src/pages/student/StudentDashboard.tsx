import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { SignedImage } from "@/lib/signedImage";
import {
  GraduationCap,
  LogOut,
  Mail,
  Phone,
  Building2,
  BookOpen,
  Calendar,
  ClipboardList,
  Users,
  ArrowLeft,
  Save,
  CalendarDays,
  Megaphone,
  Award,
  Download,
  MapPin,
  Check,
  Pin,
  User as UserIcon,
  ExternalLink,
  FileText,
  Video,
  Link as LinkIcon,
  File as FileIcon,
  Library,
} from "lucide-react";
import { toast } from "sonner";

const sb = supabase as any;

type Status = "pending" | "approved" | "suspended" | "rejected";

type Profile = {
  full_name: string | null;
  phone: string | null;
  college: string | null;
  branch: string | null;
  year: string | null;
  status: Status;
};

type Tab = "profile" | "resources" | "events" | "announcements" | "certificates" | "history";

const SEEN_KEYS: Record<string, string> = {
  events: "seen_events_at",
  announcements: "seen_announcements_at",
  certificates: "seen_certificates_at",
  resources: "seen_resources_at",
};
const seenKey = (uid: string, tab: string) => `student:${uid}:${SEEN_KEYS[tab]}`;
const getSeen = (uid: string, tab: string) => localStorage.getItem(seenKey(uid, tab)) || "1970-01-01";
const markSeen = (uid: string, tab: string) => localStorage.setItem(seenKey(uid, tab), new Date().toISOString());

const StudentDashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile>({
    full_name: "", phone: "", college: "", branch: "", year: "", status: "pending",
  });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("profile");
  const [unread, setUnread] = useState<Record<string, number>>({ events: 0, announcements: 0, certificates: 0, resources: 0 });

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await sb.from("student_profiles").select("*").eq("user_id", user.id).maybeSingle();
      if (data) setProfile({
        full_name: data.full_name ?? "", phone: data.phone ?? "", college: data.college ?? "",
        branch: data.branch ?? "", year: data.year ?? "", status: (data.status as Status) ?? "pending",
      });
      setLoading(false);
    })();
  }, [user]);

  const refreshUnread = async () => {
    if (!user) return;
    const [ev, an, ce, rs] = await Promise.all([
      sb.from("events").select("id", { count: "exact", head: true }).gt("created_at", getSeen(user.id, "events")),
      sb.from("announcements").select("id", { count: "exact", head: true }).eq("published", true).gt("created_at", getSeen(user.id, "announcements")),
      sb.from("certificates").select("id", { count: "exact", head: true }).eq("user_id", user.id).gt("created_at", getSeen(user.id, "certificates")),
      sb.from("resources").select("id", { count: "exact", head: true }).eq("published", true).gt("created_at", getSeen(user.id, "resources")),
    ]);
    setUnread({ events: ev.count ?? 0, announcements: an.count ?? 0, certificates: ce.count ?? 0, resources: rs.count ?? 0 });
  };

  useEffect(() => { if (profile.status === "approved") refreshUnread(); }, [user, profile.status]);

  const selectTab = (id: Tab) => {
    setTab(id);
    if (user && id in SEEN_KEYS) {
      markSeen(user.id, id);
      setUnread((u) => ({ ...u, [id]: 0 }));
    }
  };

  const handleSignOut = async () => { await signOut(); navigate("/", { replace: true }); };

  if (!loading && profile.status !== "approved") {
    return <StatusGate status={profile.status} email={user?.email || ""} onSignOut={handleSignOut} />;
  }

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "resources", label: "Resources", icon: Library },
    { id: "events", label: "Events", icon: CalendarDays },
    { id: "announcements", label: "Announcements", icon: Megaphone },
    { id: "certificates", label: "Certificates", icon: Award },
    { id: "history", label: "My Submissions", icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      <header className="relative border-b border-border bg-background/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold leading-tight">Student Portal</p>
              <p className="text-xs text-muted-foreground leading-tight">{user?.email}</p>
            </div>
          </div>
          <button onClick={handleSignOut} className="btn-cyber !py-2 !px-3 text-xs">
            <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="relative max-w-6xl mx-auto px-4 py-8">
        <nav className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => {
            const n = unread[t.id] || 0;
            return (
              <button key={t.id} onClick={() => selectTab(t.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors border ${
                  tab === t.id
                    ? "bg-gradient-primary text-primary-foreground border-transparent shadow-glow"
                    : "bg-background/60 border-border text-muted-foreground hover:text-foreground"
                }`}>
                <t.icon className="w-4 h-4" />{t.label}
                {n > 0 && tab !== t.id && (
                  <span className="ml-1 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold shadow-glow">
                    {n > 9 ? "9+" : n}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {tab === "profile" && <ProfileTab profile={profile} setProfile={setProfile} userId={user!.id} email={user?.email || ""} />}
        {tab === "resources" && <ResourcesTab />}
        {tab === "events" && <EventsTab userId={user!.id} />}
        {tab === "announcements" && <AnnouncementsTab />}
        {tab === "certificates" && <CertificatesTab userId={user!.id} />}
        {tab === "history" && <HistoryTab />}
      </main>
    </div>
  );
};


/* ---------------- PROFILE ---------------- */
const ProfileTab = ({ profile, setProfile, userId, email }: any) => {
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    const { status, ...editable } = profile;
    const { error } = await sb.from("student_profiles").update(editable).eq("user_id", userId);
    setSaving(false);
    error ? toast.error(error.message) : toast.success("Profile updated");
  };
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 glass rounded-2xl p-6">
        <h2 className="text-lg font-bold mb-4 inline-flex items-center gap-2"><UserIcon className="w-5 h-5 text-primary" />My Profile</h2>
        <div className="space-y-3">
          <PField label="Full name" value={profile.full_name || ""} onChange={(v) => setProfile({ ...profile, full_name: v })} />
          <PField label="Phone" value={profile.phone || ""} onChange={(v) => setProfile({ ...profile, phone: v })} />
          <PField label="College" value={profile.college || ""} onChange={(v) => setProfile({ ...profile, college: v })} />
          <div className="grid grid-cols-2 gap-3">
            <PField label="Branch" value={profile.branch || ""} onChange={(v) => setProfile({ ...profile, branch: v })} />
            <PField label="Year" value={profile.year || ""} onChange={(v) => setProfile({ ...profile, year: v })} />
          </div>
          <button onClick={save} disabled={saving} className="btn-cyber w-full justify-center mt-2">
            <Save className="w-4 h-4" />{saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>
      <aside className="glass rounded-2xl p-6 space-y-2 text-sm h-fit">
        <h3 className="font-semibold mb-3">Account</h3>
        <Info icon={Mail} text={email} />
        {profile.phone && <Info icon={Phone} text={profile.phone} />}
        {profile.college && <Info icon={Building2} text={profile.college} />}
        {(profile.branch || profile.year) && <Info icon={BookOpen} text={[profile.branch, profile.year].filter(Boolean).join(" · ")} />}
        <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground">
          Status: <span className="text-primary font-medium">Approved</span>
        </div>
      </aside>
    </section>
  );
};

/* ---------------- EVENTS ---------------- */
const EventsTab = ({ userId }: { userId: string }) => {
  const [events, setEvents] = useState<any[]>([]);
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    const [ev, regs] = await Promise.all([
      sb.from("events").select("*").order("event_date", { ascending: true, nullsFirst: false }),
      sb.from("event_registrations").select("event_id").eq("user_id", userId),
    ]);
    setEvents(ev.data ?? []);
    setRegisteredIds(new Set((regs.data ?? []).map((r: any) => r.event_id)));
    setLoading(false);
  };
  useEffect(() => { reload(); }, [userId]);

  const toggle = async (eventId: string) => {
    if (registeredIds.has(eventId)) {
      const { error } = await sb.from("event_registrations").delete().eq("event_id", eventId).eq("user_id", userId);
      if (error) return toast.error(error.message);
      toast.success("Registration cancelled");
    } else {
      const { error } = await sb.from("event_registrations").insert({ event_id: eventId, user_id: userId });
      if (error) return toast.error(error.message);
      toast.success("Registered!");
    }
    reload();
  };

  if (loading) return <p className="text-sm text-muted-foreground">Loading events…</p>;
  if (events.length === 0) return <EmptyState icon={CalendarDays} text="No events posted yet." />;

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {events.map((e) => {
        const registered = registeredIds.has(e.id);
        const closed = !e.registration_open;
        return (
          <div key={e.id} className="glass rounded-2xl p-5 flex flex-col">
            {e.cover_image_url && <SignedImage src={e.cover_image_url} alt={e.title} className="w-full h-32 object-cover rounded-xl mb-3" />}
            <h3 className="font-bold text-base">{e.title}</h3>
            {e.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{e.description}</p>}
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              {e.event_date && <div className="inline-flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(e.event_date).toLocaleString()}</div>}
              {e.location && <div className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{e.location}</div>}
            </div>
            <button onClick={() => !closed && toggle(e.id)} disabled={closed && !registered}
              className={`mt-4 w-full justify-center inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                registered ? "bg-primary/20 text-primary border border-primary/40"
                : closed ? "bg-muted/40 text-muted-foreground cursor-not-allowed"
                : "bg-gradient-primary text-primary-foreground shadow-glow"
              }`}>
              {registered ? (<><Check className="w-4 h-4" />Registered — Cancel</>) : closed ? "Registration closed" : "Register"}
            </button>
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- ANNOUNCEMENTS ---------------- */
const AnnouncementsTab = () => {
  const [items, setItems] = useState<any[] | null>(null);
  useEffect(() => {
    (async () => {
      const { data } = await sb.from("announcements").select("*").eq("published", true)
        .order("pinned", { ascending: false }).order("created_at", { ascending: false });
      setItems(data ?? []);
    })();
  }, []);
  if (items === null) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (items.length === 0) return <EmptyState icon={Megaphone} text="No announcements yet." />;
  return (
    <div className="space-y-3">
      {items.map((a) => (
        <article key={a.id} className="glass rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-bold text-base inline-flex items-center gap-2">
              {a.pinned && <Pin className="w-4 h-4 text-primary" />}{a.title}
            </h3>
            <span className="text-xs text-muted-foreground shrink-0">{new Date(a.created_at).toLocaleDateString()}</span>
          </div>
          {a.body && <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">{a.body}</p>}
        </article>
      ))}
    </div>
  );
};

/* ---------------- CERTIFICATES ---------------- */
const CertificatesTab = ({ userId }: { userId: string }) => {
  const [items, setItems] = useState<any[] | null>(null);
  useEffect(() => {
    (async () => {
      const { data } = await sb.from("certificates").select("*").eq("user_id", userId).order("issued_at", { ascending: false });
      setItems(data ?? []);
    })();
  }, [userId]);
  const download = async (c: any) => {
    const { data, error } = await sb.storage.from("certificates").createSignedUrl(c.file_path, 60);
    if (error) return toast.error(error.message);
    window.open(data.signedUrl, "_blank");
  };
  if (items === null) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (items.length === 0) return <EmptyState icon={Award} text="No certificates issued yet." />;
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {items.map((c) => (
        <div key={c.id} className="glass rounded-2xl p-5">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow mb-3">
            <Award className="w-5 h-5 text-primary-foreground" />
          </div>
          <h3 className="font-bold">{c.title}</h3>
          {c.description && <p className="text-sm text-muted-foreground mt-1">{c.description}</p>}
          <p className="text-xs text-muted-foreground mt-2">Issued {new Date(c.issued_at).toLocaleDateString()}</p>
          <button onClick={() => download(c)} className="btn-cyber w-full justify-center mt-4 !py-2 text-sm">
            <Download className="w-4 h-4" />Download
          </button>
        </div>
      ))}
    </div>
  );
};

/* ---------------- HISTORY (registrations + team apps) ---------------- */
const HistoryTab = () => {
  const [regs, setRegs] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const [r, a] = await Promise.all([
        sb.from("registrations").select("id, full_name, interest, created_at").order("created_at", { ascending: false }),
        sb.from("team_applications").select("id, full_name, interest, created_at").order("created_at", { ascending: false }),
      ]);
      setRegs(r.data ?? []); setApps(a.data ?? []); setLoading(false);
    })();
  }, []);
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Panel title="Event Registrations" icon={ClipboardList} items={regs} loading={loading}
        empty="You haven't submitted a public registration form." cta={{ label: "Register now", to: "/register" }} />
      <Panel title="Team Applications" icon={Users} items={apps} loading={loading}
        empty="You haven't applied to join the team." cta={{ label: "Join the team", to: "/joinus" }} />
    </div>
  );
};

const Panel = ({ title, icon: Icon, items, empty, cta, loading }: any) => (
  <div className="glass rounded-2xl p-6">
    <h2 className="text-lg font-bold mb-4 inline-flex items-center gap-2"><Icon className="w-5 h-5 text-primary" />{title}</h2>
    {loading ? <p className="text-sm text-muted-foreground">Loading...</p>
      : items.length === 0 ? (
        <div className="text-sm text-muted-foreground">
          <p>{empty}</p>
          {cta && <Link to={cta.to} className="inline-block mt-3 text-primary hover:underline font-medium">{cta.label} →</Link>}
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((it: any) => (
            <li key={it.id} className="py-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{it.full_name}</p>
                {it.interest && <p className="text-xs text-muted-foreground truncate">{it.interest}</p>}
              </div>
              <div className="text-xs text-muted-foreground inline-flex items-center gap-1 shrink-0">
                <Calendar className="w-3 h-3" />{new Date(it.created_at).toLocaleDateString()}
              </div>
            </li>
          ))}
        </ul>
      )}
  </div>
);

const EmptyState = ({ icon: Icon, text }: { icon: any; text: string }) => (
  <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
    <Icon className="w-8 h-8 mx-auto mb-3 opacity-50" />
    {text}
  </div>
);

const PField = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <div>
    <label className="text-[10px] font-mono-cyber tracking-widest text-muted-foreground">{label.toUpperCase()}</label>
    <input value={value} onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full px-3 py-2 rounded-lg bg-background/60 border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all text-sm" />
  </div>
);

const Info = ({ icon: Icon, text }: { icon: any; text: string }) => (
  <div className="flex items-center gap-2 text-muted-foreground">
    <Icon className="w-4 h-4 shrink-0" /><span className="truncate">{text}</span>
  </div>
);

const StatusGate = ({ status, email, onSignOut }: { status: Status; email: string; onSignOut: () => void }) => {
  const copy: Record<Status, { title: string; body: string; tone: string }> = {
    pending: { title: "Awaiting admin approval", body: "Your account has been created and is waiting for an administrator to approve access.", tone: "from-yellow-500/20 to-amber-500/10 text-yellow-300" },
    suspended: { title: "Account suspended", body: "Your access has been temporarily suspended by an administrator.", tone: "from-orange-500/20 to-red-500/10 text-orange-300" },
    rejected: { title: "Access denied", body: "Your student portal request was not approved.", tone: "from-red-500/20 to-red-500/10 text-red-300" },
    approved: { title: "", body: "", tone: "" },
  };
  const c = copy[status];
  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="relative w-full max-w-md glass rounded-3xl p-8 text-center">
        <div className={`w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br ${c.tone} flex items-center justify-center`}>
          <GraduationCap className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold mt-5">{c.title}</h1>
        <p className="text-sm text-muted-foreground mt-2">{c.body}</p>
        <p className="text-xs text-muted-foreground mt-4">Signed in as <span className="text-foreground font-medium">{email}</span></p>
        <button onClick={onSignOut} className="btn-cyber w-full justify-center mt-6"><LogOut className="w-4 h-4" />Sign out</button>
      </div>
    </div>
  );
};

/* ---------------- RESOURCES ---------------- */
type ResourceType = "note" | "video" | "pdf" | "file" | "link";
type ResourceItem = {
  id: string;
  title: string;
  description: string;
  type: ResourceType;
  category: string;
  file_path: string | null;
  url: string | null;
  created_at: string;
};

const RES_TYPE_META: Record<ResourceType, { icon: any; label: string; accent: string }> = {
  note:  { icon: FileText, label: "Note",  accent: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30" },
  video: { icon: Video,    label: "Video", accent: "text-rose-300 bg-rose-500/10 border-rose-500/30" },
  pdf:   { icon: FileText, label: "PDF",   accent: "text-amber-300 bg-amber-500/10 border-amber-500/30" },
  file:  { icon: FileIcon, label: "File",  accent: "text-sky-300 bg-sky-500/10 border-sky-500/30" },
  link:  { icon: LinkIcon, label: "Link",  accent: "text-violet-300 bg-violet-500/10 border-violet-500/30" },
};

const getResourceUrl = async (path: string | null) => {
  if (!path) return null;
  const { data } = await sb.storage.from("resources").createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
};

const ResourcesTab = () => {
  const [items, setItems] = useState<ResourceItem[] | null>(null);
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string>("all");

  useEffect(() => {
    (async () => {
      const { data } = await sb.from("resources").select("*").eq("published", true)
        .order("sort_order").order("created_at", { ascending: false });
      setItems(data ?? []);
    })();
  }, []);

  if (items === null) return <p className="text-sm text-muted-foreground">Loading…</p>;
  if (items.length === 0) return <EmptyState icon={Library} text="No resources published yet. Check back soon!" />;

  const categories = Array.from(new Set(items.map((r) => r.category))).sort();
  const filtered = items.filter((r) => {
    if (activeCat !== "all" && r.category !== activeCat) return false;
    if (!q.trim()) return true;
    const t = q.toLowerCase();
    return r.title.toLowerCase().includes(t) || r.description.toLowerCase().includes(t);
  });

  return (
    <div className="space-y-5">
      <div className="glass rounded-2xl p-5 flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h2 className="font-bold inline-flex items-center gap-2"><Library className="w-5 h-5 text-primary" />Learning resources</h2>
          <p className="text-xs text-muted-foreground mt-1">{items.length} item{items.length !== 1 ? "s" : ""} published by the team</p>
        </div>
        <input
          value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Search…"
          className="px-3 py-2 rounded-lg bg-background border border-border text-sm w-full sm:w-64"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <CatChip active={activeCat === "all"} onClick={() => setActiveCat("all")}>All</CatChip>
        {categories.map((c) => (
          <CatChip key={c} active={activeCat === c} onClick={() => setActiveCat(c)}>{c}</CatChip>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => <ResourceCard key={r.id} r={r} />)}
        {filtered.length === 0 && (
          <div className="col-span-full"><EmptyState icon={Library} text="No resources match your search." /></div>
        )}
      </div>
    </div>
  );
};

const CatChip = ({ active, onClick, children }: any) => (
  <button onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-xs border transition-colors capitalize ${
      active ? "bg-primary/15 border-primary/50 text-primary" : "bg-secondary/40 border-border text-muted-foreground hover:text-foreground"
    }`}>
    {children}
  </button>
);

const ResourceCard = ({ r }: { r: ResourceItem }) => {
  const meta = RES_TYPE_META[r.type] ?? RES_TYPE_META.file;
  const Icon = meta.icon;
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  useEffect(() => { getResourceUrl(r.file_path).then(setFileUrl); }, [r.file_path]);
  const href = r.url || fileUrl;
  const embed = r.type === "video" && r.url ? toEmbedUrl(r.url) : null;

  return (
    <article className="glass rounded-2xl overflow-hidden border border-border/50 flex flex-col hover:border-primary/50 transition-colors">
      {embed ? (
        <div className="aspect-video bg-black">
          <iframe src={embed} title={r.title} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
        </div>
      ) : (
        <div className={`h-28 flex items-center justify-center border-b border-border/40 ${meta.accent}`}>
          <Icon className="w-10 h-10" />
        </div>
      )}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-1.5 text-[10px]">
          <span className={`px-1.5 py-0.5 rounded-full border font-medium capitalize ${meta.accent}`}>{meta.label}</span>
          {r.category && <span className="text-muted-foreground capitalize">· {r.category}</span>}
        </div>
        <h3 className="font-bold text-sm leading-snug line-clamp-2">{r.title}</h3>
        {r.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-3">{r.description}</p>}
        <div className="mt-auto pt-3 flex items-center gap-2">
          {href && (
            <a href={href} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary font-medium hover:underline">
              {r.type === "pdf" || (r.file_path && r.type !== "video") ? (
                <><Download className="w-3.5 h-3.5" />Download</>
              ) : (
                <><ExternalLink className="w-3.5 h-3.5" />Open</>
              )}
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

const toEmbedUrl = (url: string) => {
  if (!url) return "";
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url;
};

export default StudentDashboard;

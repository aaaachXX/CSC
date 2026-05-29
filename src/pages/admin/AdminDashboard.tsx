import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Card } from "@/components/admin/ui";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Layers,
  Target,
  Users,
  Map,
  HelpCircle,
  Inbox,
  Settings,
  Navigation as NavIcon,
  ExternalLink,
  ArrowRight,
  Images,
  Timer,
  ClipboardList,
  UserPlus,
  FileText,
  Palette,
  Mailbox,
  Globe,
  GraduationCap,
} from "lucide-react";

const sb = supabase as any;

type Card = { to: string; icon: any; label: string; desc: string };
type Section = { id: string; label: string; icon: any; cards: Card[] };

const sections: Section[] = [
  {
    id: "content",
    label: "Site Content",
    icon: Palette,
    cards: [
      { to: "/admin/hero", icon: Sparkles, label: "Hero", desc: "Headline, CTA, stats, background" },
      { to: "/admin/timer", icon: Timer, label: "Countdown Timer", desc: "Live event countdown banner" },
      { to: "/admin/about", icon: Layers, label: "About / Overview", desc: "Pillars and intro copy" },
      { to: "/admin/mission", icon: Target, label: "Mission & Vision", desc: "Mission text and value items" },
      { to: "/admin/roadmap", icon: Map, label: "Roadmap", desc: "Phases, timing, progress" },
      { to: "/admin/faq", icon: HelpCircle, label: "FAQ", desc: "Questions & answers" },
    ],
  },
  {
    id: "people",
    label: "People",
    icon: Users,
    cards: [
      { to: "/admin/team", icon: Users, label: "Team", desc: "Members & photos" },
      { to: "/admin/administration", icon: Users, label: "Administration", desc: "Leadership posts & messages" },
      { to: "/admin/students", icon: UserPlus, label: "Students", desc: "Approve, edit, suspend portal users" },
    ],
  },
  {
    id: "media",
    label: "Media",
    icon: Images,
    cards: [
      { to: "/admin/gallery", icon: Images, label: "Gallery", desc: "Photos, categories, lightbox" },
    ],
  },
  {
    id: "submissions",
    label: "Submissions",
    icon: Mailbox,
    cards: [
      { to: "/admin/contacts", icon: Inbox, label: "Contact Messages", desc: "Public contact form inbox" },
      { to: "/admin/registrations", icon: ClipboardList, label: "Registrations", desc: "Event/program signups" },
      { to: "/admin/team-applications", icon: UserPlus, label: "Team Applications", desc: "People applying to join" },
      { to: "/admin/forms", icon: FileText, label: "Form Templates", desc: "Custom fields & questions" },
    ],
  },
  {
    id: "site",
    label: "Site Setup",
    icon: Globe,
    cards: [
      { to: "/admin/navbar", icon: NavIcon, label: "Navbar", desc: "Brand, links, CTA" },
      { to: "/admin/settings", icon: Settings, label: "Site Settings", desc: "Email, location, socials" },
    ],
  },
  {
    id: "access",
    label: "Access Control",
    icon: UserPlus,
    cards: [
      { to: "/admin/users", icon: UserPlus, label: "Users & Roles", desc: "Admins, core members, area limitations" },
    ],
  },
];

const AdminDashboard = () => {
  const { data: stats } = useQuery({
    queryKey: ["admin_stats"],
    queryFn: async () => {
      const [team, faq, road, gallery, msgs, unread, regs, apps, students, resources] = await Promise.all([
        supabase.from("team_members").select("*", { count: "exact", head: true }),
        supabase.from("faq_items").select("*", { count: "exact", head: true }),
        supabase.from("roadmap_phases").select("*", { count: "exact", head: true }),
        supabase.from("gallery_items").select("*", { count: "exact", head: true }),
        supabase.from("contact_submissions").select("*", { count: "exact", head: true }),
        supabase.from("contact_submissions").select("*", { count: "exact", head: true }).eq("is_read", false),
        supabase.from("registrations").select("*", { count: "exact", head: true }),
        supabase.from("team_applications").select("*", { count: "exact", head: true }),
        sb.from("student_profiles").select("*", { count: "exact", head: true }).eq("status", "approved"),
        sb.from("resources").select("*", { count: "exact", head: true }),
      ]);
      return {
        team: team.count ?? 0,
        faq: faq.count ?? 0,
        roadmap: road.count ?? 0,
        gallery: gallery.count ?? 0,
        messages: msgs.count ?? 0,
        unread: unread.count ?? 0,
        registrations: regs.count ?? 0,
        applications: apps.count ?? 0,
        students: students.count ?? 0,
        resources: resources.count ?? 0,
      };
    },
  });

  const statCards = [
    { label: "Approved Students", value: stats?.students, icon: UserPlus },
    { label: "Resources", value: stats?.resources, icon: GraduationCap },
    { label: "Gallery", value: stats?.gallery },
    { label: "Team", value: stats?.team },
    { label: "Registrations", value: stats?.registrations },
    { label: "Applications", value: stats?.applications },
    { label: "Messages", value: stats?.messages },
    { label: "Unread", value: stats?.unread, accent: true },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Dashboard"
        description="Manage every section of the Cyber Shield Center website."
        actions={
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass text-sm hover:bg-secondary/60 transition-colors"
          >
            <ExternalLink className="w-4 h-4" /> View Site
          </a>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
        {statCards.map((s) => (
          <Card key={s.label} className="!p-4">
            <div className="text-[10px] text-muted-foreground font-mono-cyber tracking-widest uppercase">
              {s.label}
            </div>
            <div
              className={`text-2xl md:text-3xl font-bold mt-1.5 ${
                s.accent ? "text-gradient-primary" : ""
              }`}
            >
              {s.value ?? "—"}
            </div>
          </Card>
        ))}
      </div>

      <div className="space-y-10">
        {sections.map((sec) => (
          <section key={sec.id}>
            <div className="flex items-center gap-2 mb-4">
              <sec.icon className="w-4 h-4 text-primary-glow" />
              <h2 className="text-xs uppercase tracking-[0.25em] font-mono-cyber text-muted-foreground">
                {sec.label}
              </h2>
              <div className="flex-1 h-px bg-border/50 ml-3" />
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sec.cards.map((c) => (
                <Link
                  key={c.to}
                  to={c.to}
                  className="card-cyber group flex items-center gap-4 !py-5"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shrink-0 shadow-glow">
                    <c.icon className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{c.label}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {c.desc}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary-glow transition-all" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;

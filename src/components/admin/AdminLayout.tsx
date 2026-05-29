import { ReactNode, useState } from "react";
import { Link, NavLink as RouterNavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Sparkles,
  Users,
  Map,
  HelpCircle,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
  Layers,
  Navigation as NavIcon,
  Target,
  Inbox,
  ClipboardList,
  FileText,
  UserPlus,
  Images,
  Timer,
  ChevronDown,
  Globe,
  Mailbox,
  Palette,
  GraduationCap,
  CalendarDays,
  Megaphone,
  Award,
  Library,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

type Item = { to: string; icon: any; label: string; end?: boolean };
type Group = { id: string; label: string; icon: any; area: string | null; items: Item[] };

const groups: Group[] = [
  {
    id: "overview", label: "Overview", icon: LayoutDashboard, area: null,
    items: [{ to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true }],
  },
  {
    id: "content", label: "Site Content", icon: Palette, area: "content",
    items: [
      { to: "/admin/hero", icon: Sparkles, label: "Hero" },
      { to: "/admin/timer", icon: Timer, label: "Countdown Timer" },
      { to: "/admin/about", icon: Layers, label: "About / Overview" },
      { to: "/admin/mission", icon: Target, label: "Mission & Vision" },
      { to: "/admin/roadmap", icon: Map, label: "Roadmap" },
      { to: "/admin/faq", icon: HelpCircle, label: "FAQ" },
    ],
  },
  {
    id: "people", label: "People", icon: Users, area: "people",
    items: [
      { to: "/admin/team", icon: Users, label: "Team" },
      { to: "/admin/administration", icon: Users, label: "Administration" },
      { to: "/admin/students", icon: GraduationCap, label: "Students" },
    ],
  },
  {
    id: "media", label: "Media", icon: Images, area: "media",
    items: [{ to: "/admin/gallery", icon: Images, label: "Gallery" }],
  },
  {
    id: "student-portal", label: "Student Portal", icon: GraduationCap, area: "student-portal",
    items: [
      { to: "/admin/events", icon: CalendarDays, label: "Events" },
      { to: "/admin/announcements", icon: Megaphone, label: "Announcements" },
      { to: "/admin/certificates", icon: Award, label: "Certificates" },
      { to: "/admin/resources", icon: Library, label: "Resources" },
    ],
  },
  {
    id: "submissions", label: "Submissions", icon: Mailbox, area: "submissions",
    items: [
      { to: "/admin/contacts", icon: Inbox, label: "Contact Messages" },
      { to: "/admin/registrations", icon: ClipboardList, label: "Registrations" },
      { to: "/admin/team-applications", icon: UserPlus, label: "Team Applications" },
      { to: "/admin/forms", icon: FileText, label: "Form Templates" },
    ],
  },
  {
    id: "site", label: "Site Setup", icon: Globe, area: "site",
    items: [
      { to: "/admin/navbar", icon: NavIcon, label: "Navbar" },
      { to: "/admin/settings", icon: Settings, label: "Site Settings" },
    ],
  },
  {
    id: "users", label: "Access Control", icon: Shield, area: "users",
    items: [{ to: "/admin/users", icon: UserCog, label: "Users & Roles" }],
  },
];

export const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { signOut, user, canAccess } = useAuth();
  const visibleGroups = groups.filter((g) => canAccess(g.area as any));
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isItemActive = (it: Item) =>
    it.end ? location.pathname === it.to : location.pathname.startsWith(it.to);

  const initialOpen: Record<string, boolean> = Object.fromEntries(
    visibleGroups.map((g) => [g.id, g.items.some(isItemActive) || g.id === "overview"])
  );
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(initialOpen);
  const toggle = (id: string) =>
    setOpenGroups((s) => ({ ...s, [id]: !s[id] }));

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate("/auth");
  };

  return (
    <div className="min-h-screen flex bg-background">
      <button
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-xl glass flex items-center justify-center"
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-background/70 backdrop-blur-sm z-30"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-72 z-40 glass border-r border-border/50 transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          <Link
            to="/"
            className="flex items-center gap-3 p-6 border-b border-border/50"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Shield
                className="w-5 h-5 text-primary-foreground"
                strokeWidth={2.5}
              />
            </div>
            <div>
              <div className="font-bold leading-tight">Cyber Shield</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono-cyber">
                Admin Console
              </div>
            </div>
          </Link>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {visibleGroups.map((g) => {
              const isOpen = openGroups[g.id];
              const hasActive = g.items.some(isItemActive);
              const isSingle = g.items.length === 1;

              if (isSingle) {
                const item = g.items[0];
                return (
                  <RouterNavLink
                    key={g.id}
                    to={item.to}
                    end={item.end}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-gradient-primary text-primary-foreground shadow-glow"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </RouterNavLink>
                );
              }

              return (
                <div key={g.id}>
                  <button
                    type="button"
                    onClick={() => toggle(g.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[11px] uppercase tracking-[0.18em] font-mono-cyber transition-colors ${
                      hasActive
                        ? "text-primary-glow"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    aria-expanded={isOpen}
                  >
                    <span className="flex items-center gap-2">
                      <g.icon className="w-3.5 h-3.5" />
                      {g.label}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all duration-200 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100 mt-1"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <ul className="overflow-hidden space-y-1 pl-2 border-l border-border/40 ml-3">
                      {g.items.map((item) => (
                        <li key={item.to}>
                          <RouterNavLink
                            to={item.to}
                            end={item.end}
                            onClick={() => setOpen(false)}
                            className={({ isActive }) =>
                              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                isActive
                                  ? "bg-gradient-primary text-primary-foreground shadow-glow"
                                  : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                              }`
                            }
                          >
                            <item.icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </RouterNavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="p-3 border-t border-border/50">
            <div className="px-3 py-2 mb-2 text-xs">
              <div className="text-muted-foreground">Signed in as</div>
              <div className="font-medium truncate">{user?.email}</div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10 max-w-6xl">{children}</div>
      </main>
    </div>
  );
};

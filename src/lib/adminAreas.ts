// Admin area IDs used for role-based access limitations.
// Admins always have access to every area. Core members are limited to the
// areas listed on their user_roles.areas[] (or 'all' for full access).
export const ADMIN_AREAS = [
  { id: "content", label: "Site Content", routes: ["/admin/hero", "/admin/timer", "/admin/about", "/admin/mission", "/admin/roadmap", "/admin/faq"] },
  { id: "people", label: "People", routes: ["/admin/team", "/admin/administration", "/admin/students"] },
  { id: "media", label: "Media (Gallery)", routes: ["/admin/gallery"] },
  { id: "student-portal", label: "Student Portal (Events, Announcements, Certificates, Resources)", routes: ["/admin/events", "/admin/announcements", "/admin/certificates", "/admin/resources"] },
  { id: "submissions", label: "Submissions (Contacts, Registrations, Apps, Forms)", routes: ["/admin/contacts", "/admin/registrations", "/admin/team-applications", "/admin/forms"] },
  { id: "site", label: "Site Setup (Navbar, Settings)", routes: ["/admin/navbar", "/admin/settings"] },
  { id: "users", label: "User Management", routes: ["/admin/users"] },
] as const;

export type AreaId = typeof ADMIN_AREAS[number]["id"];

export const routeToArea = (path: string): AreaId | null => {
  for (const a of ADMIN_AREAS) {
    if (a.routes.some((r) => path === r || path.startsWith(r + "/"))) return a.id as AreaId;
  }
  return null;
};

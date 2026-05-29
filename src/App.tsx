import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedAdminRoute } from "@/components/ProtectedAdminRoute";
import { ProtectedStudentRoute } from "@/components/ProtectedStudentRoute";
import StudentAuth from "./pages/student/StudentAuth.tsx";
import StudentDashboard from "./pages/student/StudentDashboard.tsx";

import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Auth from "./pages/Auth.tsx";
import Overview from "./pages/about/Overview.tsx";
import Administration from "./pages/about/Administration.tsx";
import TeamPage from "./pages/Team.tsx";
import Register from "./pages/Register.tsx";
import JoinUs from "./pages/JoinUs.tsx";
import GalleryPage from "./pages/Gallery.tsx";
import AdminDashboard from "./pages/admin/AdminDashboard.tsx";
import GalleryAdmin from "./pages/admin/GalleryAdmin.tsx";
import TimerAdmin from "./pages/admin/TimerAdmin.tsx";
import FormsAdmin from "./pages/admin/FormsAdmin.tsx";
import TeamApplicationsAdmin from "./pages/admin/TeamApplicationsAdmin.tsx";
import HeroAdmin from "./pages/admin/HeroAdmin.tsx";
import AboutAdmin from "./pages/admin/AboutAdmin.tsx";
import AdministrationAdmin from "./pages/admin/AdministrationAdmin.tsx";
import MissionAdmin from "./pages/admin/MissionAdmin.tsx";
import TeamAdmin from "./pages/admin/TeamAdmin.tsx";
import RoadmapAdmin from "./pages/admin/RoadmapAdmin.tsx";
import FAQAdmin from "./pages/admin/FAQAdmin.tsx";
import ContactsAdmin from "./pages/admin/ContactsAdmin.tsx";
import NavbarAdmin from "./pages/admin/NavbarAdmin.tsx";
import RegistrationsAdmin from "./pages/admin/RegistrationsAdmin.tsx";
import SettingsAdmin from "./pages/admin/SettingsAdmin.tsx";
import StudentsAdmin from "./pages/admin/StudentsAdmin.tsx";
import EventsAdmin from "./pages/admin/EventsAdmin.tsx";
import AnnouncementsAdmin from "./pages/admin/AnnouncementsAdmin.tsx";
import CertificatesAdmin from "./pages/admin/CertificatesAdmin.tsx";
import ResourcesAdmin from "./pages/admin/ResourcesAdmin.tsx";
import UsersAdmin from "./pages/admin/UsersAdmin.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/about/overview" element={<Overview />} />
            <Route path="/about/administration" element={<Administration />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/register" element={<Register />} />
            <Route path="/joinus" element={<JoinUs />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/student/login" element={<StudentAuth />} />
            <Route path="/student" element={<ProtectedStudentRoute><StudentDashboard /></ProtectedStudentRoute>} />
            <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
            <Route path="/admin/gallery" element={<ProtectedAdminRoute><GalleryAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/timer" element={<ProtectedAdminRoute><TimerAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/forms" element={<ProtectedAdminRoute><FormsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/team-applications" element={<ProtectedAdminRoute><TeamApplicationsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/hero" element={<ProtectedAdminRoute><HeroAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/about" element={<ProtectedAdminRoute><AboutAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/administration" element={<ProtectedAdminRoute><AdministrationAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/mission" element={<ProtectedAdminRoute><MissionAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/team" element={<ProtectedAdminRoute><TeamAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/roadmap" element={<ProtectedAdminRoute><RoadmapAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/faq" element={<ProtectedAdminRoute><FAQAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/contacts" element={<ProtectedAdminRoute><ContactsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/navbar" element={<ProtectedAdminRoute><NavbarAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/registrations" element={<ProtectedAdminRoute><RegistrationsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/settings" element={<ProtectedAdminRoute><SettingsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/students" element={<ProtectedAdminRoute><StudentsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/events" element={<ProtectedAdminRoute><EventsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/announcements" element={<ProtectedAdminRoute><AnnouncementsAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/certificates" element={<ProtectedAdminRoute><CertificatesAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/resources" element={<ProtectedAdminRoute><ResourcesAdmin /></ProtectedAdminRoute>} />
            <Route path="/admin/users" element={<ProtectedAdminRoute area="users"><UsersAdmin /></ProtectedAdminRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

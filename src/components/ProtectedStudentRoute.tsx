import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";

export const ProtectedStudentRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <GraduationCap className="w-10 h-10 text-primary animate-pulse" />
          <p className="text-sm text-muted-foreground font-mono-cyber">Loading portal...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/student/login" replace />;
  return <>{children}</>;
};

import { useAuth } from "@/contexts/AuthContext";
import { Navigate, useLocation } from "react-router-dom";
import { Shield } from "lucide-react";
import { routeToArea } from "@/lib/adminAreas";

export const ProtectedAdminRoute = ({
  children,
  area,
}: {
  children: React.ReactNode;
  /** Optional explicit area; falls back to current pathname → area mapping. */
  area?: string;
}) => {
  const { user, isAdmin, isCore, canAccess, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Shield className="w-10 h-10 text-primary animate-pulse" />
          <p className="text-sm text-muted-foreground font-mono-cyber">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  const targetArea = (area as any) ?? routeToArea(location.pathname);

  // Admins always pass
  if (isAdmin) return <>{children}</>;
  // Core members pass if their areas include the route's area (or 'all')
  if (isCore && canAccess(targetArea)) return <>{children}</>;

  return <Navigate to="/auth?denied=1" replace />;
};

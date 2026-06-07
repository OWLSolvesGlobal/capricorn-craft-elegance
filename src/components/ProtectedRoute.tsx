import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import StaffNav from "@/components/StaffNav";

const ProtectedRoute = ({ children, hideNav }: { children: React.ReactNode; hideNav?: boolean }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      {!hideNav && <StaffNav />}
      {children}
    </>
  );
};

export default ProtectedRoute;

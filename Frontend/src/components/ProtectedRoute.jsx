
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Loading...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!user.profileCompleted) {
        return <Navigate to="/complete-profile" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;

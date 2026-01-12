import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LoadingPage } from '@/components/ui/loading';

/**
 * Protected Route Component
 * Wraps routes that require authentication
 * 
 * Usage:
 * <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
 */
export function ProtectedRoute({ children, allowedRoles = [] }) {
    const { isAuthenticated, user, isLoading } = useAuthStore();

    // Show loading while checking auth
    if (isLoading) {
        return <LoadingPage />;
    }

    // Redirect to login if not authenticated
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Check role-based access
    if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
}

/**
 * Public Route Component
 * Redirects to dashboard if already authenticated
 * Used for login/register pages
 */
export function PublicRoute({ children }) {
    const { isAuthenticated, user } = useAuthStore();

    if (isAuthenticated && user) {
        // Redirect to role-specific dashboard
        const dashboardRoutes = {
            admin: '/admin/dashboard',
            manager: '/manager/dashboard',
            tutor: '/tutor/dashboard',
            parent: '/parent/dashboard',
        };

        return <Navigate to={dashboardRoutes[user.role] || '/'} replace />;
    }

    return children;
}

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { ProtectedRoute, PublicRoute } from '@/components/ProtectedRoute';
import { LoadingPage } from '@/components/ui/loading';

// Auth pages
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

// Admin pages
import AdminDashboard from '@/pages/admin/Dashboard';
import ManageManagers from '@/pages/admin/ManageManagers';

// Manager pages
import ManagerDashboard from '@/pages/manager/Dashboard';
import ManageTutors from '@/pages/manager/ManageTutors';
import ManageAssignments from '@/pages/manager/ManageAssignments';
import ManageParents from '@/pages/manager/ManageParents';

// Tutor pages
import TutorDashboard from '@/pages/tutor/Dashboard';
import TutorAssignments from '@/pages/tutor/Assignments';
import TutorAssignmentDetail from '@/pages/tutor/AssignmentDetail';
import TutorProfile from '@/pages/tutor/Profile';

// Parent pages
import ParentDashboard from '@/pages/parent/Dashboard';
import PostAssignment from '@/pages/parent/PostAssignment';
import ParentAssignments from '@/pages/parent/Assignments';
import ParentAssignmentDetail from '@/pages/parent/AssignmentDetail';
import ParentProfile from '@/pages/parent/Profile';

// Layouts
import AdminLayout from '@/layouts/AdminLayout';
import ManagerLayout from '@/layouts/ManagerLayout';
import TutorLayout from '@/layouts/TutorLayout';
import ParentLayout from '@/layouts/ParentLayout';

function App() {
    const { initializeAuth, isLoading } = useAuthStore();

    useEffect(() => {
        initializeAuth();
    }, [initializeAuth]);

    if (isLoading) {
        return <LoadingPage />;
    }

    return (
        <BrowserRouter
            future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
            }}
        >
            <Toaster position="top-right" richColors />
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

                {/* Admin routes */}
                <Route
                    path="/admin/*"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="managers" element={<ManageManagers />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                </Route>

                {/* Manager routes */}
                <Route
                    path="/manager/*"
                    element={
                        <ProtectedRoute allowedRoles={['manager']}>
                            <ManagerLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="dashboard" element={<ManagerDashboard />} />
                    <Route path="tutors" element={<ManageTutors />} />
                    <Route path="assignments" element={<ManageAssignments />} />
                    <Route path="parents" element={<ManageParents />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                </Route>

                {/* Tutor routes */}
                <Route
                    path="/tutor/*"
                    element={
                        <ProtectedRoute allowedRoles={['tutor']}>
                            <TutorLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="dashboard" element={<TutorDashboard />} />
                    <Route path="assignments" element={<TutorAssignments />} />
                    <Route path="assignments/:id" element={<TutorAssignmentDetail />} />
                    <Route path="profile" element={<TutorProfile />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                </Route>

                {/* Parent routes */}
                <Route
                    path="/parent/*"
                    element={
                        <ProtectedRoute allowedRoles={['parent']}>
                            <ParentLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="dashboard" element={<ParentDashboard />} />
                    <Route path="post-assignment" element={<PostAssignment />} />
                    <Route path="assignments" element={<ParentAssignments />} />
                    <Route path="assignments/:id" element={<ParentAssignmentDetail />} />
                    <Route path="profile" element={<ParentProfile />} />
                    <Route index element={<Navigate to="dashboard" replace />} />
                </Route>

                {/* Default redirect */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

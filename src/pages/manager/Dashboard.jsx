import { useEffect, useState } from 'react';
import { adminService, assignmentService, userService } from '@/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/loading';
import { Users, GraduationCap, FileText, UserCheck, Clock, CheckCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VERIFICATION_STATUS } from '@/lib/constants';

export default function ManagerDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchDashboard();
        setRefreshing(false);
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);

            // Fetch dashboard stats
            const dashboardRes = await adminService.getDashboard();
            const dashboardData = dashboardRes?.data || dashboardRes;

            // Set stats directly from admin dashboard
            setStats({
                ...dashboardData.stats,
                recentAssignments: dashboardData.recentActivities?.assignments || [],
                pendingTutors: [], // This would need a separate endpoint for pending tutors
            });
        } catch (error) {
            console.error('Failed to fetch dashboard:', error);
            console.error('Error details:', error.response?.data || error.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Spinner size="lg" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">Manager Dashboard</h1>
                    <p className="text-muted-foreground">Overview of your management activities</p>
                </div>
                <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Tutors</CardTitle>
                        <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.users?.totalTutors || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats?.users?.verifiedTutors || 0} verified
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Parents</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.users?.totalParents || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
                        <UserCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.users?.pendingTutors || 0}</div>
                        <Link to="/manager/tutors">
                            <p className="text-xs text-primary hover:underline mt-1">Review now</p>
                        </Link>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.assignments?.total || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats?.assignments?.pending || 0} pending
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Pending Tutor Verifications</CardTitle>
                            <Link to="/manager/tutors">
                                <Button variant="outline" size="sm">
                                    View All
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {stats?.pendingTutors?.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-4">
                                No pending verifications
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {stats?.pendingTutors?.slice(0, 5).map((tutor) => (
                                    <div
                                        key={tutor._id}
                                        className="flex items-center justify-between p-2 border rounded"
                                    >
                                        <div>
                                            <p className="text-sm font-medium">
                                                {tutor.profile?.firstName} {tutor.profile?.lastName}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{tutor.email}</p>
                                        </div>
                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                                            <Clock className="h-3 w-3" />
                                            Pending
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Recent Assignments</CardTitle>
                            <Link to="/manager/assignments">
                                <Button variant="outline" size="sm">
                                    View All
                                </Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {stats?.recentAssignments?.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-4">
                                No assignments yet
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {stats?.recentAssignments?.slice(0, 5).map((assignment) => (
                                    <div
                                        key={assignment._id}
                                        className="flex items-center justify-between p-2 border rounded"
                                    >
                                        <div className="flex-1">
                                            <p className="text-sm font-medium">{assignment.title}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {assignment.subject} • {assignment.class}
                                            </p>
                                        </div>
                                        <span
                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${assignment.status === 'completed'
                                                ? 'bg-green-100 text-green-800'
                                                : assignment.status === 'pending'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-blue-100 text-blue-800'
                                                }`}
                                        >
                                            {assignment.status === 'completed' ? (
                                                <CheckCircle className="h-3 w-3" />
                                            ) : (
                                                <Clock className="h-3 w-3" />
                                            )}
                                            {assignment.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Link to="/manager/tutors">
                    <Card className="hover:bg-muted transition-colors cursor-pointer">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="h-5 w-5" />
                                Manage Tutors
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                Verify and manage tutor accounts
                            </p>
                        </CardContent>
                    </Card>
                </Link>

                <Link to="/manager/assignments">
                    <Card className="hover:bg-muted transition-colors cursor-pointer">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Manage Assignments
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                View and assign tutors to assignments
                            </p>
                        </CardContent>
                    </Card>
                </Link>

                <Link to="/manager/parents">
                    <Card className="hover:bg-muted transition-colors cursor-pointer">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Manage Parents
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                View and manage parent accounts
                            </p>
                        </CardContent>
                    </Card>
                </Link>
            </div>
        </div>
    );
}

import { useEffect, useState } from 'react';
import { tutorService, ratingService } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/loading';
import { FileText, Clock, CheckCircle, Star, UserCheck, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

// Global event emitter for dashboard refresh
const dashboardEvents = new EventTarget();

// Global function to trigger dashboard refresh
export const refreshTutorDashboard = () => {
    dashboardEvents.dispatchEvent(new CustomEvent('refresh'));
    window.dispatchEvent(new CustomEvent('dashboard-refresh'));
};

// Global function to notify assignment update
export const notifyAssignmentUpdate = () => {
    dashboardEvents.dispatchEvent(new CustomEvent('assignment-updated'));
    window.dispatchEvent(new CustomEvent('assignment-updated'));
};

export default function TutorDashboard() {
    const { user } = useAuthStore();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchDashboard();

        // Listen for dashboard refresh events
        const handleRefreshEvent = () => {
            fetchDashboard();
        };

        // Listen for assignment status updates
        const handleAssignmentUpdate = () => {
            fetchDashboard();
        };

        dashboardEvents.addEventListener('refresh', handleRefreshEvent);
        dashboardEvents.addEventListener('assignment-updated', handleAssignmentUpdate);

        // Also listen to window events for cross-component communication
        window.addEventListener('dashboard-refresh', handleRefreshEvent);
        window.addEventListener('assignment-updated', handleAssignmentUpdate);

        // Set up polling for automatic refresh every 30 seconds
        const pollInterval = setInterval(() => {
            fetchDashboard();
        }, 30000);

        // Refresh when window gains focus (user returns to tab)
        const handleFocus = () => {
            fetchDashboard();
        };
        window.addEventListener('focus', handleFocus);

        return () => {
            dashboardEvents.removeEventListener('refresh', handleRefreshEvent);
            dashboardEvents.removeEventListener('assignment-updated', handleAssignmentUpdate);
            window.removeEventListener('dashboard-refresh', handleRefreshEvent);
            window.removeEventListener('assignment-updated', handleAssignmentUpdate);
            clearInterval(pollInterval);
            window.removeEventListener('focus', handleFocus);
        };
    }, []);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchDashboard();
        setRefreshing(false);
    };

    const fetchDashboard = async () => {
        try {
            console.log('🔄 Fetching tutor dashboard data...');
            console.log('👤 Current user:', user);
            console.log('🔍 User role:', user?.role);

            if (!user || user.role !== 'tutor') {
                console.error('❌ User is not authenticated as tutor');
                setStats({
                    total: 0,
                    pending: 0,
                    inProgress: 0,
                    completed: 0,
                    recent: [],
                    averageRating: 0,
                    totalRatings: 0,
                });
                setLoading(false);
                return;
            }

            const [dashboardRes, ratingsRes] = await Promise.all([
                tutorService.getDashboard().catch(err => {
                    console.error('❌ Dashboard API Error:', err);
                    if (err.response?.status === 401) {
                        console.error('❌ Authentication failed - user may not be logged in as tutor');
                    }
                    return { data: { stats: { assignments: {} }, recentAssignments: [] } };
                }),
                user?._id ? ratingService.getTutorRatings(user._id, { limit: 1 }).catch(err => {
                    console.error('❌ Ratings API Error:', err);
                    return { data: { stats: { averageRating: 0, totalRatings: 0 } } };
                }) : Promise.resolve({ data: { stats: { averageRating: 0, totalRatings: 0 } } }),
            ]);

            console.log('📊 Dashboard API Response:', dashboardRes);
            console.log('⭐ Ratings API Response:', ratingsRes);

            const dashboardData = dashboardRes.data || dashboardRes;
            const ratingStats = ratingsRes.data?.stats || { averageRating: 0, totalRatings: 0 };

            console.log('📈 Processed Dashboard Data:', dashboardData);

            const stats = {
                total: dashboardData.stats?.assignments?.total || 0,
                pending: dashboardData.stats?.assignments?.pending || 0,
                inProgress: dashboardData.stats?.assignments?.inProgress || 0,
                completed: dashboardData.stats?.assignments?.completed || 0,
                recent: dashboardData.recentAssignments || [],
                averageRating: ratingStats.averageRating,
                totalRatings: ratingStats.totalRatings,
            };

            console.log('🔢 Final Stats Object:', stats);
            setStats(stats);
        } catch (error) {
            console.error('❌ Failed to fetch dashboard:', error);
            // Set default stats to prevent UI from breaking
            setStats({
                total: 0,
                pending: 0,
                inProgress: 0,
                completed: 0,
                recent: [],
                averageRating: 0,
                totalRatings: 0,
            });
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

    const verificationStatus = user?.tutorDetails?.verificationStatus;

    // Show authentication error if user is not a tutor
    if (user && user.role !== 'tutor') {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-semibold">Access Denied</h1>
                        <p className="text-muted-foreground">You don't have access to the tutor dashboard</p>
                    </div>
                </div>
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2">
                            <UserCheck className="h-5 w-5 text-red-600" />
                            <div>
                                <p className="font-medium text-red-900">Authentication Issue</p>
                                <p className="text-sm text-red-700">
                                    Current role: {user.role}. Please log in as a tutor to access this dashboard.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">Tutor Dashboard</h1>
                    <p className="text-muted-foreground">Welcome back, {user?.profile?.firstName}!</p>
                </div>
                <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {verificationStatus === 'pending' && (
                <Card className="border-yellow-200 bg-yellow-50">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-yellow-600" />
                            <div>
                                <p className="font-medium text-yellow-900">Verification Pending</p>
                                <p className="text-sm text-yellow-700">
                                    Your profile is under review. You'll be notified once verified.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {verificationStatus === 'rejected' && (
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2">
                            <UserCheck className="h-5 w-5 text-red-600" />
                            <div>
                                <p className="font-medium text-red-900">Verification Rejected</p>
                                <p className="text-sm text-red-700">
                                    Your verification was rejected. Please contact support for more information.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
                        <FileText className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.total || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.pending || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.completed || 0}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {stats?.averageRating ? stats.averageRating.toFixed(1) : '0.0'}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {stats?.totalRatings || 0} ratings
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Recent Assignments</CardTitle>
                        <Link to="/tutor/assignments">
                            <Button variant="outline" size="sm">
                                View All
                            </Button>
                        </Link>
                    </div>
                </CardHeader>
                <CardContent>
                    {stats?.recent?.length === 0 ? (
                        <div className="text-center py-8">
                            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No assignments assigned yet</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {stats?.recent?.map((assignment) => (
                                <Link
                                    key={assignment._id}
                                    to={`/tutor/assignments/${assignment._id}`}
                                    className="block p-3 border rounded hover:bg-muted transition-colors"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium">{assignment.title}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {assignment.subject} • {assignment.class}
                                            </p>
                                        </div>
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs ${assignment.completionStatus?.isComplete
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-blue-100 text-blue-800'
                                                }`}
                                        >
                                            {assignment.completionStatus?.isComplete ? 'Completed' : 'Active'}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

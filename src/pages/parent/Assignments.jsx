import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assignmentService } from '@/services';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/loading';
import { Plus, Search, FileText, Clock, CheckCircle, XCircle, User } from 'lucide-react';
import { ASSIGNMENT_STATUS } from '@/lib/constants';
import { toast } from 'sonner';

export default function ParentAssignments() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchAssignments();
    }, [statusFilter]);

    const fetchAssignments = async () => {
        try {
            setLoading(true);
            const params = {};
            if (statusFilter) params.status = statusFilter;
            if (search) params.search = search;

            const response = await assignmentService.getAll(params);
            setAssignments(response.data.assignments || []);
        } catch (error) {
            toast.error('Failed to load assignments');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchAssignments();
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this assignment?')) return;

        try {
            await assignmentService.delete(id);
            toast.success('Assignment deleted successfully');
            fetchAssignments();
        } catch (error) {
            toast.error('Failed to delete assignment');
        }
    };

    const getStatusBadge = (status, isComplete) => {
        if (isComplete) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3" />
                    Completed
                </span>
            );
        }

        const statusConfig = {
            [ASSIGNMENT_STATUS.PENDING]: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
            [ASSIGNMENT_STATUS.ASSIGNED]: { label: 'Assigned', className: 'bg-blue-100 text-blue-800' },
            [ASSIGNMENT_STATUS.IN_PROGRESS]: { label: 'In Progress', className: 'bg-purple-100 text-purple-800' },
            [ASSIGNMENT_STATUS.COMPLETED]: { label: 'Completed', className: 'bg-green-100 text-green-800' },
            [ASSIGNMENT_STATUS.CANCELLED]: { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
        };

        const config = statusConfig[status] || statusConfig[ASSIGNMENT_STATUS.PENDING];

        return (
            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${config.className}`}>
                <Clock className="h-3 w-3" />
                {config.label}
            </span>
        );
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
                    <h1 className="text-3xl font-semibold">My Assignments</h1>
                    <p className="text-muted-foreground">View and manage your posted assignments</p>
                </div>
                <Link to="/parent/post-assignment">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Post New Assignment
                    </Button>
                </Link>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4">
                        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                            <Input
                                placeholder="Search assignments..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="flex-1"
                            />
                            <Button type="submit" variant="outline">
                                <Search className="h-4 w-4" />
                            </Button>
                        </form>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-3 py-2 border rounded-md"
                        >
                            <option value="">All Status</option>
                            <option value={ASSIGNMENT_STATUS.PENDING}>Pending</option>
                            <option value={ASSIGNMENT_STATUS.ASSIGNED}>Assigned</option>
                            <option value={ASSIGNMENT_STATUS.IN_PROGRESS}>In Progress</option>
                            <option value={ASSIGNMENT_STATUS.COMPLETED}>Completed</option>
                            <option value={ASSIGNMENT_STATUS.CANCELLED}>Cancelled</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {assignments.length === 0 ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No assignments found</h3>
                        <p className="text-muted-foreground mb-4">
                            {search || statusFilter
                                ? 'Try adjusting your filters'
                                : 'Get started by posting your first assignment'}
                        </p>
                        {!search && !statusFilter && (
                            <Link to="/parent/post-assignment">
                                <Button>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Post New Assignment
                                </Button>
                            </Link>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {assignments.map((assignment) => (
                        <Card key={assignment._id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-xl">{assignment.title}</CardTitle>
                                        <CardDescription className="mt-1">
                                            {assignment.subject} • {assignment.class}
                                        </CardDescription>
                                    </div>
                                    {getStatusBadge(assignment.status, assignment.completionStatus?.isComplete)}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                                    {assignment.description}
                                </p>

                                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                                    {assignment.assignedTo && (
                                        <div className="flex items-center gap-1">
                                            <User className="h-4 w-4" />
                                            <span>
                                                Assigned to: {assignment.assignedTo.profile?.firstName}{' '}
                                                {assignment.assignedTo.profile?.lastName}
                                            </span>
                                        </div>
                                    )}
                                    {assignment.location && (
                                        <span>📍 {assignment.location}</span>
                                    )}
                                    {assignment.assignmentDetails?.rate && (
                                        <span>💰 ${assignment.assignmentDetails.rate}/hr</span>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Link to={`/parent/assignments/${assignment._id}`}>
                                        <Button variant="outline" size="sm">
                                            View Details
                                        </Button>
                                    </Link>
                                    {assignment.status === ASSIGNMENT_STATUS.PENDING && (
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelete(assignment._id)}
                                        >
                                            <XCircle className="h-4 w-4 mr-1" />
                                            Delete
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

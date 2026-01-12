import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { assignmentService } from '@/services';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/loading';
import { FileText, Clock, CheckCircle, MessageSquare, Star } from 'lucide-react';
import { ASSIGNMENT_STATUS } from '@/lib/constants';
import { toast } from 'sonner';

export default function TutorAssignments() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'completed'

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            setLoading(true);
            const response = await assignmentService.getAll();
            setAssignments(response.data.assignments || []);
        } catch (error) {
            toast.error('Failed to load assignments');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkComplete = async (id, isComplete) => {
        try {
            await assignmentService.updateStatus(id, { isComplete });
            toast.success(isComplete ? 'Assignment marked as complete' : 'Assignment marked as incomplete');
            fetchAssignments();
        } catch (error) {
            toast.error('Failed to update assignment status');
        }
    };

    const pendingAssignments = assignments.filter(
        (a) => !a.completionStatus?.isComplete && a.status !== ASSIGNMENT_STATUS.CANCELLED
    );

    const completedAssignments = assignments.filter((a) => a.completionStatus?.isComplete);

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
            [ASSIGNMENT_STATUS.ASSIGNED]: { label: 'Assigned', className: 'bg-blue-100 text-blue-800' },
            [ASSIGNMENT_STATUS.IN_PROGRESS]: { label: 'In Progress', className: 'bg-purple-100 text-purple-800' },
        };

        const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800' };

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

    const displayAssignments = activeTab === 'pending' ? pendingAssignments : completedAssignments;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-semibold">My Assignments</h1>
                <p className="text-muted-foreground">View and manage your assigned assignments</p>
            </div>

            <div className="flex gap-2 border-b">
                <button
                    onClick={() => setActiveTab('pending')}
                    className={`px-4 py-2 font-medium transition-colors ${
                        activeTab === 'pending'
                            ? 'border-b-2 border-primary text-primary'
                            : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    Pending ({pendingAssignments.length})
                </button>
                <button
                    onClick={() => setActiveTab('completed')}
                    className={`px-4 py-2 font-medium transition-colors ${
                        activeTab === 'completed'
                            ? 'border-b-2 border-primary text-primary'
                            : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    Completed ({completedAssignments.length})
                </button>
            </div>

            {displayAssignments.length === 0 ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">
                            No {activeTab === 'pending' ? 'pending' : 'completed'} assignments
                        </h3>
                        <p className="text-muted-foreground">
                            {activeTab === 'pending'
                                ? 'You have no pending assignments at the moment'
                                : 'You have not completed any assignments yet'}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {displayAssignments.map((assignment) => (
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
                                    {assignment.postedBy && (
                                        <span>
                                            Posted by: {assignment.postedBy.profile?.firstName}{' '}
                                            {assignment.postedBy.profile?.lastName}
                                        </span>
                                    )}
                                    {assignment.location && <span>📍 {assignment.location}</span>}
                                    {assignment.assignmentDetails?.rate && (
                                        <span>💰 ${assignment.assignmentDetails.rate}/hr</span>
                                    )}
                                </div>

                                {assignment.assignmentDetails?.timings && assignment.assignmentDetails.timings.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-sm font-medium mb-2">Schedule:</p>
                                        <div className="space-y-1">
                                            {assignment.assignmentDetails.timings.map((timing, idx) => (
                                                <div key={idx} className="text-sm text-muted-foreground">
                                                    {new Date(timing.date).toLocaleDateString()} • {timing.startTime} - {timing.endTime}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-2">
                                    <Link to={`/tutor/assignments/${assignment._id}`}>
                                        <Button variant="outline" size="sm">
                                            <MessageSquare className="h-4 w-4 mr-1" />
                                            View & Comment
                                        </Button>
                                    </Link>
                                    {activeTab === 'pending' && (
                                        <Button
                                            variant="default"
                                            size="sm"
                                            onClick={() => handleMarkComplete(assignment._id, true)}
                                        >
                                            <CheckCircle className="h-4 w-4 mr-1" />
                                            Mark Complete
                                        </Button>
                                    )}
                                    {activeTab === 'completed' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleMarkComplete(assignment._id, false)}
                                        >
                                            Mark Incomplete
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

import { useEffect, useState } from 'react';
import { assignmentService, userService } from '@/services';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Spinner } from '@/components/ui/loading';
import { FileText, Search, UserPlus, Clock, CheckCircle } from 'lucide-react';
import { ASSIGNMENT_STATUS } from '@/lib/constants';
import { toast } from 'sonner';

export default function ManageAssignments() {
    const [assignments, setAssignments] = useState([]);
    const [tutors, setTutors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [assigning, setAssigning] = useState(false);
    const [assignForm, setAssignForm] = useState({
        tutorId: '',
        rate: '',
        assignmentReason: '',
        timings: [],
    });

    useEffect(() => {
        fetchAssignments();
        fetchTutors();
    }, [statusFilter]);

    const fetchAssignments = async () => {
        try {
            setLoading(true);
            const params = {};
            if (statusFilter) params.status = statusFilter;
            if (search) params.search = search;

            const response = await assignmentService.getAll(params);
            // Handle both response structures: { data: { assignments: [...] } } or { assignments: [...] }
            const assignments = response?.data?.assignments || response?.assignments || [];
            setAssignments(assignments);
        } catch (error) {
            console.error('Failed to load assignments:', error);
            console.error('Error response:', error.response?.data);
            toast.error(error.response?.data?.message || 'Failed to load assignments');
            setAssignments([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchTutors = async () => {
        try {
            const response = await userService.getTutors({ isVerified: true, isActive: true });
            setTutors(response.data.tutors || []);
        } catch (error) {
            console.error('Failed to load tutors:', error);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchAssignments();
    };

    const handleAssignTutor = async () => {
        if (!assignForm.tutorId || !assignForm.rate) {
            toast.error('Please select a tutor and enter a rate');
            return;
        }

        try {
            setAssigning(true);
            await assignmentService.assignTutor(selectedAssignment._id, {
                tutorId: assignForm.tutorId,
                rate: parseFloat(assignForm.rate),
                assignmentReason: assignForm.assignmentReason,
                timings: assignForm.timings.length > 0 ? assignForm.timings : selectedAssignment.assignmentDetails?.timings,
            });
            toast.success('Tutor assigned successfully');
            setSelectedAssignment(null);
            setAssignForm({ tutorId: '', rate: '', assignmentReason: '', timings: [] });
            fetchAssignments();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to assign tutor');
        } finally {
            setAssigning(false);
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
            <div>
                <h1 className="text-3xl font-semibold">Manage Assignments</h1>
                <p className="text-muted-foreground">View and assign tutors to assignments</p>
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
                        </select>
                    </div>
                </CardContent>
            </Card>

            {assignments.length === 0 ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No assignments found</h3>
                        <p className="text-muted-foreground">Try adjusting your filters</p>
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
                                    <span>
                                        Posted by: {assignment.postedBy?.profile?.firstName}{' '}
                                        {assignment.postedBy?.profile?.lastName}
                                    </span>
                                    {assignment.assignedTo ? (
                                        <span className="text-green-600">
                                            ✓ Assigned to: {assignment.assignedTo.profile?.firstName}{' '}
                                            {assignment.assignedTo.profile?.lastName}
                                        </span>
                                    ) : (
                                        <span className="text-yellow-600">⚠ Not assigned</span>
                                    )}
                                    {assignment.location && <span>📍 {assignment.location}</span>}
                                </div>

                                {assignment.assignmentDetails?.rate && (
                                    <div className="mb-4 text-sm">
                                        <span className="font-medium">Rate: </span>
                                        <span className="text-muted-foreground">
                                            ${assignment.assignmentDetails.rate}/hr
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center gap-2">
                                    {!assignment.assignedTo && assignment.status === ASSIGNMENT_STATUS.PENDING && (
                                        <Button
                                            variant="default"
                                            size="sm"
                                            onClick={() => setSelectedAssignment(assignment)}
                                        >
                                            <UserPlus className="h-4 w-4 mr-1" />
                                            Assign Tutor
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {selectedAssignment && (
                <Card className="fixed inset-4 z-50 overflow-auto bg-background border-2">
                    <CardHeader>
                        <CardTitle>Assign Tutor to Assignment</CardTitle>
                        <CardDescription>{selectedAssignment.title}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="tutorId">Select Tutor *</Label>
                            <select
                                id="tutorId"
                                value={assignForm.tutorId}
                                onChange={(e) => setAssignForm({ ...assignForm, tutorId: e.target.value })}
                                className="w-full px-3 py-2 border rounded-md"
                                required
                            >
                                <option value="">Choose a tutor...</option>
                                {tutors.map((tutor) => (
                                    <option key={tutor._id} value={tutor._id}>
                                        {tutor.profile?.firstName} {tutor.profile?.lastName} - {tutor.tutorDetails?.subjects?.join(', ')}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="rate">Hourly Rate ($) *</Label>
                            <Input
                                id="rate"
                                type="number"
                                min="0"
                                step="0.01"
                                value={assignForm.rate}
                                onChange={(e) => setAssignForm({ ...assignForm, rate: e.target.value })}
                                placeholder="e.g., 50.00"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="assignmentReason">Assignment Reason</Label>
                            <Input
                                id="assignmentReason"
                                value={assignForm.assignmentReason}
                                onChange={(e) => setAssignForm({ ...assignForm, assignmentReason: e.target.value })}
                                placeholder="Reason for assignment (optional)"
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button onClick={handleAssignTutor} disabled={assigning} className="flex-1">
                                {assigning && <Spinner size="sm" className="mr-2" />}
                                Assign Tutor
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSelectedAssignment(null);
                                    setAssignForm({ tutorId: '', rate: '', assignmentReason: '', timings: [] });
                                }}
                            >
                                Cancel
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

import { useEffect, useState } from 'react';
import { userService } from '@/services';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/loading';
import { Search, CheckCircle, XCircle, Clock, UserCheck, UserX } from 'lucide-react';
import { VERIFICATION_STATUS } from '@/lib/constants';
import { toast } from 'sonner';

export default function ManageTutors() {
    const [tutors, setTutors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchTutors();
    }, [statusFilter]);

    const fetchTutors = async () => {
        try {
            setLoading(true);
            const params = {};
            if (statusFilter) params.status = statusFilter;
            if (search) params.search = search;

            const response = await userService.getTutors(params);
            // Handle both response structures: { data: { tutors: [...] } } or { tutors: [...] }
            const tutors = response?.data?.tutors || response?.tutors || [];
            setTutors(tutors);
        } catch (error) {
            console.error('Failed to load tutors:', error);
            console.error('Error response:', error.response?.data);
            toast.error(error.response?.data?.message || 'Failed to load tutors');
            setTutors([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchTutors();
    };

    const handleVerify = async (tutorId, status) => {
        try {
            await userService.verifyTutor(tutorId, status);
            toast.success(`Tutor ${status} successfully`);
            fetchTutors();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to verify tutor');
        }
    };

    const handleToggleActivation = async (userId, currentStatus) => {
        try {
            await userService.toggleActivation(userId, !currentStatus);
            toast.success(`Tutor ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
            fetchTutors();
        } catch (error) {
            toast.error('Failed to update tutor status');
        }
    };

    const getStatusBadge = (tutor) => {
        const verificationStatus = tutor.tutorDetails?.verificationStatus;
        const isActive = tutor.isActive;

        if (!isActive) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
                    <UserX className="h-3 w-3" />
                    Deactivated
                </span>
            );
        }

        if (verificationStatus === VERIFICATION_STATUS.APPROVED) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3" />
                    Verified
                </span>
            );
        } else if (verificationStatus === VERIFICATION_STATUS.REJECTED) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
                    <XCircle className="h-3 w-3" />
                    Rejected
                </span>
            );
        } else {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
                    <Clock className="h-3 w-3" />
                    Pending
                </span>
            );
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
            <div>
                <h1 className="text-3xl font-semibold">Manage Tutors</h1>
                <p className="text-muted-foreground">Verify and manage tutors</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4">
                        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                            <Input
                                placeholder="Search tutors..."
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
                            <option value={VERIFICATION_STATUS.PENDING}>Pending</option>
                            <option value={VERIFICATION_STATUS.APPROVED}>Approved</option>
                            <option value={VERIFICATION_STATUS.REJECTED}>Rejected</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {tutors.length === 0 ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <UserCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No tutors found</h3>
                        <p className="text-muted-foreground">Try adjusting your filters</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {tutors.map((tutor) => (
                        <Card key={tutor._id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-xl">
                                            {tutor.profile?.firstName} {tutor.profile?.lastName}
                                        </CardTitle>
                                        <CardDescription className="mt-1">{tutor.email}</CardDescription>
                                    </div>
                                    {getStatusBadge(tutor)}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <p className="text-sm font-medium">Phone</p>
                                        <p className="text-sm text-muted-foreground">{tutor.profile?.phone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">City</p>
                                        <p className="text-sm text-muted-foreground">{tutor.profile?.city || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Subjects</p>
                                        <p className="text-sm text-muted-foreground">
                                            {tutor.tutorDetails?.subjects?.join(', ') || 'N/A'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Experience</p>
                                        <p className="text-sm text-muted-foreground">
                                            {tutor.tutorDetails?.experience || 0} years
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Hourly Rate</p>
                                        <p className="text-sm text-muted-foreground">
                                            ${tutor.tutorDetails?.hourlyRate || 'N/A'}/hr
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Qualifications</p>
                                        <p className="text-sm text-muted-foreground">
                                            {tutor.tutorDetails?.qualifications?.join(', ') || 'N/A'}
                                        </p>
                                    </div>
                                </div>

                                {tutor.tutorDetails?.bio && (
                                    <div className="mb-4">
                                        <p className="text-sm font-medium">Bio</p>
                                        <p className="text-sm text-muted-foreground">{tutor.tutorDetails.bio}</p>
                                    </div>
                                )}

                                <div className="flex items-center gap-2">
                                    {tutor.tutorDetails?.verificationStatus === VERIFICATION_STATUS.PENDING && (
                                        <>
                                            <Button
                                                variant="default"
                                                size="sm"
                                                onClick={() => handleVerify(tutor._id, VERIFICATION_STATUS.APPROVED)}
                                            >
                                                <CheckCircle className="h-4 w-4 mr-1" />
                                                Approve
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => handleVerify(tutor._id, VERIFICATION_STATUS.REJECTED)}
                                            >
                                                <XCircle className="h-4 w-4 mr-1" />
                                                Reject
                                            </Button>
                                        </>
                                    )}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleToggleActivation(tutor._id, tutor.isActive)}
                                    >
                                        {tutor.isActive ? (
                                            <>
                                                <UserX className="h-4 w-4 mr-1" />
                                                Deactivate
                                            </>
                                        ) : (
                                            <>
                                                <UserCheck className="h-4 w-4 mr-1" />
                                                Activate
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

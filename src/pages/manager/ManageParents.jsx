import { useEffect, useState } from 'react';
import { userService } from '@/services';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/loading';
import { Search, UserCheck, UserX } from 'lucide-react';
import { toast } from 'sonner';

export default function ManageParents() {
    const [parents, setParents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchParents();
    }, []);

    const fetchParents = async () => {
        try {
            setLoading(true);
            const params = {};
            if (search) params.search = search;

            const response = await userService.getParents(params);
            // Handle both response structures: { data: { parents: [...] } } or { parents: [...] }
            const parents = response?.data?.parents || response?.parents || [];
            setParents(parents);
        } catch (error) {
            console.error('Failed to load parents:', error);
            console.error('Error response:', error.response?.data);
            toast.error(error.response?.data?.message || 'Failed to load parents');
            setParents([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchParents();
    };

    const handleToggleActivation = async (userId, currentStatus) => {
        try {
            await userService.toggleActivation(userId, !currentStatus);
            toast.success(`Parent ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
            fetchParents();
        } catch (error) {
            toast.error('Failed to update parent status');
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
                <h1 className="text-3xl font-semibold">Manage Parents</h1>
                <p className="text-muted-foreground">View and manage parent accounts</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Search</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSearch} className="flex gap-2">
                        <Input
                            placeholder="Search parents..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="flex-1"
                        />
                        <Button type="submit" variant="outline">
                            <Search className="h-4 w-4" />
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {parents.length === 0 ? (
                <Card>
                    <CardContent className="p-12 text-center">
                        <UserCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No parents found</h3>
                        <p className="text-muted-foreground">Try adjusting your search</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {parents.map((parent) => (
                        <Card key={parent._id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-xl">
                                            {parent.profile?.firstName} {parent.profile?.lastName}
                                        </CardTitle>
                                        <CardDescription className="mt-1">{parent.email}</CardDescription>
                                    </div>
                                    {parent.isActive ? (
                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                            <UserCheck className="h-3 w-3" />
                                            Active
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
                                            <UserX className="h-3 w-3" />
                                            Deactivated
                                        </span>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <p className="text-sm font-medium">Phone</p>
                                        <p className="text-sm text-muted-foreground">{parent.profile?.phone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">City</p>
                                        <p className="text-sm text-muted-foreground">{parent.profile?.city || 'N/A'}</p>
                                    </div>
                                    {parent.parentDetails?.studentName && (
                                        <div>
                                            <p className="text-sm font-medium">Student Name</p>
                                            <p className="text-sm text-muted-foreground">
                                                {parent.parentDetails.studentName}
                                            </p>
                                        </div>
                                    )}
                                    {parent.parentDetails?.class && (
                                        <div>
                                            <p className="text-sm font-medium">Class/Grade</p>
                                            <p className="text-sm text-muted-foreground">{parent.parentDetails.class}</p>
                                        </div>
                                    )}
                                    {parent.parentDetails?.educationBoard && (
                                        <div>
                                            <p className="text-sm font-medium">Education Board</p>
                                            <p className="text-sm text-muted-foreground">
                                                {parent.parentDetails.educationBoard}
                                            </p>
                                        </div>
                                    )}
                                    {parent.parentDetails?.schoolName && (
                                        <div>
                                            <p className="text-sm font-medium">School Name</p>
                                            <p className="text-sm text-muted-foreground">
                                                {parent.parentDetails.schoolName}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleToggleActivation(parent._id, parent.isActive)}
                                >
                                    {parent.isActive ? (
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
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

import { useEffect, useState } from 'react';
import { userService } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea, Label } from '@/components/ui/input';
import { Spinner } from '@/components/ui/loading';
import { Alert } from '@/components/ui/alert';
import { Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ParentProfile() {
    const { user, updateUser, logout } = useAuthStore();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        profile: {
            firstName: '',
            lastName: '',
            phone: '',
            city: '',
            gender: '',
        },
        parentDetails: {
            studentName: '',
            studentAge: '',
            class: '',
            educationBoard: '',
            schoolName: '',
        },
    });

    useEffect(() => {
        if (user) {
            setFormData({
                profile: {
                    firstName: user.profile?.firstName || '',
                    lastName: user.profile?.lastName || '',
                    phone: user.profile?.phone || '',
                    city: user.profile?.city || '',
                    gender: user.profile?.gender || '',
                },
                parentDetails: {
                    studentName: user.parentDetails?.studentName || '',
                    studentAge: user.parentDetails?.studentAge || '',
                    class: user.parentDetails?.class || '',
                    educationBoard: user.parentDetails?.educationBoard || '',
                    schoolName: user.parentDetails?.schoolName || '',
                },
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('profile.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                profile: { ...prev.profile, [field]: value },
            }));
        } else if (name.startsWith('parentDetails.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                parentDetails: { ...prev.parentDetails, [field]: value },
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSaving(true);

        try {
            const response = await userService.updateProfile({
                profile: formData.profile,
                parentDetails: {
                    ...formData.parentDetails,
                    studentAge: formData.parentDetails.studentAge ? parseInt(formData.parentDetails.studentAge) : undefined,
                },
            });
            updateUser(response.data.user);
            toast.success('Profile updated successfully');
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Failed to update profile';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;

        try {
            await userService.deleteAccount();
            toast.success('Account deleted successfully');
            logout();
        } catch (error) {
            toast.error('Failed to delete account');
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-semibold">My Profile</h1>
                <p className="text-muted-foreground">Manage your profile and student information</p>
            </div>

            {error && <Alert variant="destructive" description={error} />}

            <form onSubmit={handleSubmit} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Personal Information</CardTitle>
                        <CardDescription>Your basic profile details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First Name *</Label>
                                <Input
                                    id="firstName"
                                    name="profile.firstName"
                                    value={formData.profile.firstName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name *</Label>
                                <Input
                                    id="lastName"
                                    name="profile.lastName"
                                    value={formData.profile.lastName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone *</Label>
                                <Input
                                    id="phone"
                                    name="profile.phone"
                                    value={formData.profile.phone}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    name="profile.city"
                                    value={formData.profile.city}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="gender">Gender</Label>
                            <select
                                id="gender"
                                name="profile.gender"
                                value={formData.profile.gender}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="">Select gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Student Information</CardTitle>
                        <CardDescription>Details about the student</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="studentName">Student Name</Label>
                                <Input
                                    id="studentName"
                                    name="parentDetails.studentName"
                                    value={formData.parentDetails.studentName}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="studentAge">Student Age</Label>
                                <Input
                                    id="studentAge"
                                    type="number"
                                    min="3"
                                    max="25"
                                    name="parentDetails.studentAge"
                                    value={formData.parentDetails.studentAge}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="class">Class/Grade</Label>
                                <Input
                                    id="class"
                                    name="parentDetails.class"
                                    value={formData.parentDetails.class}
                                    onChange={handleChange}
                                    placeholder="e.g., 10th Grade, Class 12"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="educationBoard">Education Board</Label>
                                <Input
                                    id="educationBoard"
                                    name="parentDetails.educationBoard"
                                    value={formData.parentDetails.educationBoard}
                                    onChange={handleChange}
                                    placeholder="e.g., CBSE, ICSE"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="schoolName">School Name</Label>
                            <Input
                                id="schoolName"
                                name="parentDetails.schoolName"
                                value={formData.parentDetails.schoolName}
                                onChange={handleChange}
                            />
                        </div>
                    </CardContent>
                </Card>

                <div className="flex gap-4">
                    <Button type="submit" disabled={saving} className="flex-1">
                        {saving && <Spinner size="sm" className="mr-2" />}
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleDeleteAccount}
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Account
                    </Button>
                </div>
            </form>
        </div>
    );
}

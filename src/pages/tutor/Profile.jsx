import { useEffect, useState } from 'react';
import { userService } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea, Label } from '@/components/ui/input';
import { Spinner } from '@/components/ui/loading';
import { Alert } from '@/components/ui/alert';
import { Save, CheckCircle, Clock, XCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore as useAuth } from '@/store/authStore';

export default function TutorProfile() {
    const { user, updateUser, logout } = useAuthStore();
    const [loading, setLoading] = useState(false);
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
        tutorDetails: {
            qualifications: [],
            subjects: [],
            experience: '',
            hourlyRate: '',
            bio: '',
            availability: [],
        },
    });

    const [newQualification, setNewQualification] = useState('');
    const [newSubject, setNewSubject] = useState('');
    const [newAvailability, setNewAvailability] = useState({ day: '', startTime: '', endTime: '' });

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
                tutorDetails: {
                    qualifications: user.tutorDetails?.qualifications || [],
                    subjects: user.tutorDetails?.subjects || [],
                    experience: user.tutorDetails?.experience || '',
                    hourlyRate: user.tutorDetails?.hourlyRate || '',
                    bio: user.tutorDetails?.bio || '',
                    availability: user.tutorDetails?.availability || [],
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
        } else if (name.startsWith('tutorDetails.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                tutorDetails: { ...prev.tutorDetails, [field]: value },
            }));
        }
    };

    const addQualification = () => {
        if (newQualification.trim()) {
            setFormData(prev => ({
                ...prev,
                tutorDetails: {
                    ...prev.tutorDetails,
                    qualifications: [...prev.tutorDetails.qualifications, newQualification.trim()],
                },
            }));
            setNewQualification('');
        }
    };

    const removeQualification = (index) => {
        setFormData(prev => ({
            ...prev,
            tutorDetails: {
                ...prev.tutorDetails,
                qualifications: prev.tutorDetails.qualifications.filter((_, i) => i !== index),
            },
        }));
    };

    const addSubject = () => {
        if (newSubject.trim()) {
            setFormData(prev => ({
                ...prev,
                tutorDetails: {
                    ...prev.tutorDetails,
                    subjects: [...prev.tutorDetails.subjects, newSubject.trim()],
                },
            }));
            setNewSubject('');
        }
    };

    const removeSubject = (index) => {
        setFormData(prev => ({
            ...prev,
            tutorDetails: {
                ...prev.tutorDetails,
                subjects: prev.tutorDetails.subjects.filter((_, i) => i !== index),
            },
        }));
    };

    const addAvailability = () => {
        if (newAvailability.day && newAvailability.startTime && newAvailability.endTime) {
            setFormData(prev => ({
                ...prev,
                tutorDetails: {
                    ...prev.tutorDetails,
                    availability: [...prev.tutorDetails.availability, { ...newAvailability }],
                },
            }));
            setNewAvailability({ day: '', startTime: '', endTime: '' });
        }
    };

    const removeAvailability = (index) => {
        setFormData(prev => ({
            ...prev,
            tutorDetails: {
                ...prev.tutorDetails,
                availability: prev.tutorDetails.availability.filter((_, i) => i !== index),
            },
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSaving(true);

        try {
            const response = await userService.updateProfile({
                profile: formData.profile,
                tutorDetails: {
                    ...formData.tutorDetails,
                    experience: parseInt(formData.tutorDetails.experience) || 0,
                    hourlyRate: parseFloat(formData.tutorDetails.hourlyRate) || 0,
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

    const getVerificationStatus = () => {
        if (!user?.tutorDetails?.verificationStatus) return null;

        const status = user.tutorDetails.verificationStatus;
        if (status === 'approved') {
            return (
                <div className="flex items-center gap-2 px-3 py-2 bg-green-100 text-green-800 rounded">
                    <CheckCircle className="h-4 w-4" />
                    <span className="font-medium">Verified</span>
                </div>
            );
        } else if (status === 'rejected') {
            return (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-100 text-red-800 rounded">
                    <XCircle className="h-4 w-4" />
                    <span className="font-medium">Rejected</span>
                </div>
            );
        } else {
            return (
                <div className="flex items-center gap-2 px-3 py-2 bg-yellow-100 text-yellow-800 rounded">
                    <Clock className="h-4 w-4" />
                    <span className="font-medium">Pending Verification</span>
                </div>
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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-semibold">My Profile</h1>
                    <p className="text-muted-foreground">Manage your profile information</p>
                </div>
                {getVerificationStatus()}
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
                        <CardTitle>Tutor Details</CardTitle>
                        <CardDescription>Your professional information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="bio">Bio</Label>
                            <Textarea
                                id="bio"
                                name="tutorDetails.bio"
                                value={formData.tutorDetails.bio}
                                onChange={handleChange}
                                placeholder="Tell us about yourself..."
                                rows={4}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="experience">Years of Experience</Label>
                                <Input
                                    id="experience"
                                    type="number"
                                    min="0"
                                    name="tutorDetails.experience"
                                    value={formData.tutorDetails.experience}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                                <Input
                                    id="hourlyRate"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    name="tutorDetails.hourlyRate"
                                    value={formData.tutorDetails.hourlyRate}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Qualifications</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={newQualification}
                                    onChange={(e) => setNewQualification(e.target.value)}
                                    placeholder="e.g., B.Ed, M.Sc Mathematics"
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addQualification())}
                                />
                                <Button type="button" onClick={addQualification} variant="outline">
                                    Add
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.tutorDetails.qualifications.map((qual, index) => (
                                    <span
                                        key={index}
                                        className="inline-flex items-center gap-1 px-2 py-1 bg-muted rounded text-sm"
                                    >
                                        {qual}
                                        <button
                                            type="button"
                                            onClick={() => removeQualification(index)}
                                            className="hover:text-destructive"
                                        >
                                            <XCircle className="h-3 w-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Subjects</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={newSubject}
                                    onChange={(e) => setNewSubject(e.target.value)}
                                    placeholder="e.g., Mathematics, Physics"
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSubject())}
                                />
                                <Button type="button" onClick={addSubject} variant="outline">
                                    Add
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.tutorDetails.subjects.map((subject, index) => (
                                    <span
                                        key={index}
                                        className="inline-flex items-center gap-1 px-2 py-1 bg-muted rounded text-sm"
                                    >
                                        {subject}
                                        <button
                                            type="button"
                                            onClick={() => removeSubject(index)}
                                            className="hover:text-destructive"
                                        >
                                            <XCircle className="h-3 w-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Availability</Label>
                            <div className="grid grid-cols-4 gap-2">
                                <select
                                    value={newAvailability.day}
                                    onChange={(e) => setNewAvailability({ ...newAvailability, day: e.target.value })}
                                    className="px-3 py-2 border rounded-md"
                                >
                                    <option value="">Day</option>
                                    <option value="monday">Monday</option>
                                    <option value="tuesday">Tuesday</option>
                                    <option value="wednesday">Wednesday</option>
                                    <option value="thursday">Thursday</option>
                                    <option value="friday">Friday</option>
                                    <option value="saturday">Saturday</option>
                                    <option value="sunday">Sunday</option>
                                </select>
                                <Input
                                    type="time"
                                    value={newAvailability.startTime}
                                    onChange={(e) => setNewAvailability({ ...newAvailability, startTime: e.target.value })}
                                    placeholder="Start"
                                />
                                <Input
                                    type="time"
                                    value={newAvailability.endTime}
                                    onChange={(e) => setNewAvailability({ ...newAvailability, endTime: e.target.value })}
                                    placeholder="End"
                                />
                                <Button type="button" onClick={addAvailability} variant="outline">
                                    Add
                                </Button>
                            </div>
                            <div className="space-y-1 mt-2">
                                {formData.tutorDetails.availability.map((avail, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                                        <span className="text-sm capitalize">
                                            {avail.day} • {avail.startTime} - {avail.endTime}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeAvailability(index)}
                                            className="hover:text-destructive"
                                        >
                                            <XCircle className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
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

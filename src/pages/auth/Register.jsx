import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/loading';
import { GraduationCap, User, BookOpen } from 'lucide-react';

export default function Register() {
    const navigate = useNavigate();
    const { register, isLoading, error, clearError } = useAuthStore();

    const [userType, setUserType] = useState('parent'); // 'parent' or 'tutor'
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        profile: {
            firstName: '',
            lastName: '',
            phone: '',
            city: '',
            gender: 'male',
        },
        parentDetails: {
            studentName: '',
            studentAge: '',
            class: '',
            educationBoard: '',
            schoolName: '',
        },
        tutorDetails: {
            qualifications: '',
            subjects: '',
            experience: '',
            hourlyRate: '',
            bio: '',
        },
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name.includes('.')) {
            const [section, field] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [section]: { ...prev[section], [field]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
        clearError();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        const userData = {
            email: formData.email,
            password: formData.password,
            role: userType,
            profile: formData.profile,
        };

        if (userType === 'parent') {
            userData.parentDetails = {
                ...formData.parentDetails,
                studentAge: parseInt(formData.parentDetails.studentAge),
            };
        } else {
            userData.tutorDetails = {
                qualifications: formData.tutorDetails.qualifications.split(',').map(q => q.trim()),
                subjects: formData.tutorDetails.subjects.split(',').map(s => s.trim()),
                experience: parseInt(formData.tutorDetails.experience),
                hourlyRate: parseFloat(formData.tutorDetails.hourlyRate),
                bio: formData.tutorDetails.bio,
            };
        }

        const result = await register(userData);

        if (result.success) {
            navigate('/');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-8">
            <Card className="w-full max-w-2xl">
                <CardHeader className="space-y-1 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary">
                        <GraduationCap className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <CardTitle className="text-2xl">Create an account</CardTitle>
                    <CardDescription>Join Tuition Masters as a parent or tutor</CardDescription>
                </CardHeader>
                <CardContent>
                    {/* User Type Selection */}
                    <div className="mb-6 flex gap-4">
                        <button
                            type="button"
                            onClick={() => setUserType('parent')}
                            className={`flex-1 rounded-lg border-2 p-4 text-center transition-colors ${userType === 'parent'
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:border-primary/50'
                                }`}
                        >
                            <User className="mx-auto mb-2 h-6 w-6" />
                            <div className="font-medium">Parent/Student</div>
                            <div className="text-xs text-muted-foreground">Find tutors for your child</div>
                        </button>
                        <button
                            type="button"
                            onClick={() => setUserType('tutor')}
                            className={`flex-1 rounded-lg border-2 p-4 text-center transition-colors ${userType === 'tutor'
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:border-primary/50'
                                }`}
                        >
                            <BookOpen className="mx-auto mb-2 h-6 w-6" />
                            <div className="font-medium">Tutor</div>
                            <div className="text-xs text-muted-foreground">Teach students and earn</div>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && <Alert variant="destructive" description={error} />}

                        {/* Personal Information */}
                        <div className="space-y-4">
                            <h3 className="font-medium">Personal Information</h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input
                                        id="firstName"
                                        name="profile.firstName"
                                        value={formData.profile.firstName}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input
                                        id="lastName"
                                        name="profile.lastName"
                                        value={formData.profile.lastName}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        name="profile.phone"
                                        type="tel"
                                        value={formData.profile.phone}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    name="profile.city"
                                    value={formData.profile.city}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        {/* Role-specific fields */}
                        {userType === 'parent' ? (
                            <div className="space-y-4">
                                <h3 className="font-medium">Student Information</h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="studentName">Student Name</Label>
                                        <Input
                                            id="studentName"
                                            name="parentDetails.studentName"
                                            value={formData.parentDetails.studentName}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="studentAge">Student Age</Label>
                                        <Input
                                            id="studentAge"
                                            name="parentDetails.studentAge"
                                            type="number"
                                            value={formData.parentDetails.studentAge}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="class">Class</Label>
                                        <Input
                                            id="class"
                                            name="parentDetails.class"
                                            placeholder="e.g., 10th Grade"
                                            value={formData.parentDetails.class}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="educationBoard">Education Board</Label>
                                        <Input
                                            id="educationBoard"
                                            name="parentDetails.educationBoard"
                                            placeholder="e.g., CBSE, ICSE"
                                            value={formData.parentDetails.educationBoard}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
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
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <h3 className="font-medium">Professional Information</h3>
                                <div className="space-y-2">
                                    <Label htmlFor="qualifications">Qualifications (comma-separated)</Label>
                                    <Input
                                        id="qualifications"
                                        name="tutorDetails.qualifications"
                                        placeholder="e.g., B.Ed, M.Sc Mathematics"
                                        value={formData.tutorDetails.qualifications}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="subjects">Subjects (comma-separated)</Label>
                                    <Input
                                        id="subjects"
                                        name="tutorDetails.subjects"
                                        placeholder="e.g., Mathematics, Physics"
                                        value={formData.tutorDetails.subjects}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label htmlFor="experience">Experience (years)</Label>
                                        <Input
                                            id="experience"
                                            name="tutorDetails.experience"
                                            type="number"
                                            value={formData.tutorDetails.experience}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                                        <Input
                                            id="hourlyRate"
                                            name="tutorDetails.hourlyRate"
                                            type="number"
                                            step="0.01"
                                            value={formData.tutorDetails.hourlyRate}
                                            onChange={handleChange}
                                            required
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="bio">Bio</Label>
                                    <Textarea
                                        id="bio"
                                        name="tutorDetails.bio"
                                        placeholder="Tell us about yourself..."
                                        value={formData.tutorDetails.bio}
                                        onChange={handleChange}
                                        disabled={isLoading}
                                    />
                                </div>
                                <Alert variant="warning" description="Your account will be verified by an admin before you can start teaching." />
                            </div>
                        )}

                        {/* Password */}
                        <div className="space-y-4">
                            <h3 className="font-medium">Security</h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
                                    <Input
                                        id="password"
                                        name="password"
                                        type="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                                    <Input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>
                        </div>

                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Spinner size="sm" className="mr-2" />}
                            Create Account
                        </Button>

                        <div className="text-center text-sm text-muted-foreground">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary hover:underline">
                                Sign in
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

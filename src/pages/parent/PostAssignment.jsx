import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { assignmentService } from '@/services';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/loading';
import { Plus, X, Upload, Link as LinkIcon } from 'lucide-react';
import { toast } from 'sonner';

export default function PostAssignment() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        subject: '',
        class: '',
        location: '',
        timings: [{ date: '', startTime: '', endTime: '' }],
    });

    const [files, setFiles] = useState([]);
    const [googleDriveLinks, setGoogleDriveLinks] = useState([{ link: '', description: '' }]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError(null);
    };

    const handleTimingChange = (index, field, value) => {
        const newTimings = [...formData.timings];
        newTimings[index][field] = value;
        setFormData(prev => ({ ...prev, timings: newTimings }));
    };

    const addTiming = () => {
        setFormData(prev => ({
            ...prev,
            timings: [...prev.timings, { date: '', startTime: '', endTime: '' }],
        }));
    };

    const removeTiming = (index) => {
        setFormData(prev => ({
            ...prev,
            timings: prev.timings.filter((_, i) => i !== index),
        }));
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles(prev => [...prev, ...selectedFiles]);
    };

    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleDriveLinkChange = (index, field, value) => {
        const newLinks = [...googleDriveLinks];
        newLinks[index][field] = value;
        setGoogleDriveLinks(newLinks);
    };

    const addDriveLink = () => {
        setGoogleDriveLinks(prev => [...prev, { link: '', description: '' }]);
    };

    const removeDriveLink = (index) => {
        setGoogleDriveLinks(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            // Validate required fields
            if (!formData.title || !formData.description || !formData.subject || !formData.class) {
                throw new Error('Please fill in all required fields');
            }

            // Create assignment
            const assignmentData = {
                ...formData,
                googleDriveLinks: googleDriveLinks
                    .filter(link => link.link.trim())
                    .map(link => ({
                        link: link.link.trim(),
                        description: link.description.trim() || undefined,
                    })),
            };

            const response = await assignmentService.create(assignmentData);

            // Upload files if any (optional - don't fail if upload fails)
            if (files.length > 0) {
                try {
                    await assignmentService.uploadFiles(response.data.assignment._id, files);
                } catch (uploadError) {
                    console.error('File upload failed:', uploadError);
                    // Don't throw - assignment is created, files can be uploaded later
                    toast.warning('Assignment created but file upload failed. You can upload files later.');
                }
            }

            toast.success('Assignment created successfully!');
            navigate('/parent/assignments');
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'Failed to create assignment';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-semibold">Post New Assignment</h1>
                <p className="text-muted-foreground">Create a new tuition assignment for tutors</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                    <Alert variant="destructive" description={error} />
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Assignment Details</CardTitle>
                        <CardDescription>Basic information about the assignment</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title *</Label>
                            <Input
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="e.g., Mathematics Tutoring for Grade 10"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description *</Label>
                            <Textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe the assignment requirements, topics to cover, etc."
                                rows={5}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="subject">Subject *</Label>
                                <Input
                                    id="subject"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    placeholder="e.g., Mathematics, Physics"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="class">Class/Grade *</Label>
                                <Input
                                    id="class"
                                    name="class"
                                    value={formData.class}
                                    onChange={handleChange}
                                    placeholder="e.g., 10th Grade, Class 12"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="location">Location</Label>
                            <Input
                                id="location"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="e.g., Online, New York, etc."
                            />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Timings</CardTitle>
                        <CardDescription>Schedule for the tuition sessions</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {formData.timings.map((timing, index) => (
                            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                                <div className="space-y-2">
                                    <Label>Date</Label>
                                    <Input
                                        type="date"
                                        value={timing.date}
                                        onChange={(e) => handleTimingChange(index, 'date', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Start Time</Label>
                                    <Input
                                        type="time"
                                        value={timing.startTime}
                                        onChange={(e) => handleTimingChange(index, 'startTime', e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>End Time</Label>
                                    <Input
                                        type="time"
                                        value={timing.endTime}
                                        onChange={(e) => handleTimingChange(index, 'endTime', e.target.value)}
                                    />
                                </div>
                                <div className="flex gap-2">
                                    {formData.timings.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            onClick={() => removeTiming(index)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                        <Button type="button" variant="outline" onClick={addTiming} className="w-full">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Timing
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Files</CardTitle>
                        <CardDescription>Upload assignment files (PDF, Word, Images)</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="files">Upload Files</Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    id="files"
                                    type="file"
                                    multiple
                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                    className="flex-1"
                                />
                                <Upload className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Supported: PDF, Word documents, Images (max 5MB each)
                            </p>
                        </div>

                        {files.length > 0 && (
                            <div className="space-y-2">
                                <Label>Selected Files</Label>
                                <div className="space-y-2">
                                    {files.map((file, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 border rounded">
                                            <span className="text-sm">{file.name}</span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => removeFile(index)}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Google Drive Links</CardTitle>
                        <CardDescription>Add links to files stored in Google Drive</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {googleDriveLinks.map((driveLink, index) => (
                            <div key={index} className="space-y-2 p-4 border rounded">
                                <div className="flex items-center justify-between mb-2">
                                    <Label>Drive Link {index + 1}</Label>
                                    {googleDriveLinks.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeDriveLink(index)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Input
                                        type="url"
                                        placeholder="https://drive.google.com/..."
                                        value={driveLink.link}
                                        onChange={(e) => handleDriveLinkChange(index, 'link', e.target.value)}
                                    />
                                    <Input
                                        type="text"
                                        placeholder="Description (optional)"
                                        value={driveLink.description}
                                        onChange={(e) => handleDriveLinkChange(index, 'description', e.target.value)}
                                    />
                                </div>
                            </div>
                        ))}
                        <Button type="button" variant="outline" onClick={addDriveLink} className="w-full">
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Add Google Drive Link
                        </Button>
                    </CardContent>
                </Card>

                <div className="flex gap-4">
                    <Button type="submit" disabled={loading} className="flex-1">
                        {loading && <Spinner size="sm" className="mr-2" />}
                        Create Assignment
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate('/parent/assignments')}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    );
}

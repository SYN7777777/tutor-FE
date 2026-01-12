import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentService, commentService, ratingService } from '@/services';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea, Label } from '@/components/ui/input';
import { Spinner } from '@/components/ui/loading';
import { ArrowLeft, MessageSquare, Star, FileText, Link as LinkIcon, Download, X } from 'lucide-react';
import { toast } from 'sonner';

export default function ParentAssignmentDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [assignment, setAssignment] = useState(null);
    const [comments, setComments] = useState([]);
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [showRatingForm, setShowRatingForm] = useState(false);
    const [rating, setRating] = useState(5);
    const [review, setReview] = useState('');

    useEffect(() => {
        fetchAssignment();
        fetchComments();
        fetchRatings();
    }, [id]);

    const fetchAssignment = async () => {
        try {
            const response = await assignmentService.getById(id);
            setAssignment(response.data.assignment);
        } catch (error) {
            toast.error('Failed to load assignment');
            navigate('/parent/assignments');
        } finally {
            setLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const response = await commentService.getComments(id);
            setComments(response.data.comments || []);
        } catch (error) {
            console.error('Failed to load comments:', error);
        }
    };

    const fetchRatings = async () => {
        try {
            const response = await ratingService.getAssignmentRatings(id);
            setRatings(response.data.ratings || []);
        } catch (error) {
            console.error('Failed to load ratings:', error);
        }
    };

    const handleAddComment = async () => {
        if (!commentText.trim()) return;

        try {
            await commentService.addComment(id, commentText);
            toast.success('Comment added');
            setCommentText('');
            fetchComments();
        } catch (error) {
            toast.error('Failed to add comment');
        }
    };

    const handleReply = async (parentCommentId) => {
        if (!replyText.trim()) return;

        try {
            await commentService.replyToComment(parentCommentId, replyText);
            toast.success('Reply added');
            setReplyText('');
            setReplyingTo(null);
            fetchComments();
        } catch (error) {
            toast.error('Failed to add reply');
        }
    };

    const handleSubmitRating = async () => {
        if (!rating) {
            toast.error('Please select a rating');
            return;
        }

        try {
            await ratingService.addRating(id, rating, review);
            toast.success('Rating submitted successfully');
            setShowRatingForm(false);
            setRating(5);
            setReview('');
            fetchRatings();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit rating');
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this assignment?')) return;

        try {
            await assignmentService.delete(id);
            toast.success('Assignment deleted');
            navigate('/parent/assignments');
        } catch (error) {
            toast.error('Failed to delete assignment');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Spinner size="lg" />
            </div>
        );
    }

    if (!assignment) return null;

    const userRating = ratings.find(r => r.ratedBy._id === user?._id);
    const canRate = assignment.assignedTo && assignment.completionStatus?.isComplete && !userRating;

    return (
        <div className="space-y-6">
            <Button variant="ghost" onClick={() => navigate('/parent/assignments')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Assignments
            </Button>

            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <CardTitle className="text-2xl">{assignment.title}</CardTitle>
                            <CardDescription className="mt-2">
                                {assignment.subject} • {assignment.class}
                            </CardDescription>
                        </div>
                        {assignment.status === 'pending' && (
                            <Button variant="destructive" onClick={handleDelete}>
                                <X className="h-4 w-4 mr-2" />
                                Delete
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h3 className="font-semibold mb-2">Description</h3>
                        <p className="text-muted-foreground whitespace-pre-wrap">{assignment.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {assignment.assignedTo && (
                            <div>
                                <h3 className="font-semibold mb-2">Assigned Tutor</h3>
                                <p className="text-muted-foreground">
                                    {assignment.assignedTo.profile?.firstName} {assignment.assignedTo.profile?.lastName}
                                </p>
                            </div>
                        )}
                        {assignment.location && (
                            <div>
                                <h3 className="font-semibold mb-2">Location</h3>
                                <p className="text-muted-foreground">{assignment.location}</p>
                            </div>
                        )}
                        {assignment.assignmentDetails?.rate && (
                            <div>
                                <h3 className="font-semibold mb-2">Rate</h3>
                                <p className="text-muted-foreground">${assignment.assignmentDetails.rate}/hr</p>
                            </div>
                        )}
                        <div>
                            <h3 className="font-semibold mb-2">Status</h3>
                            <p className="text-muted-foreground capitalize">
                                {assignment.completionStatus?.isComplete ? 'Completed' : assignment.status}
                            </p>
                        </div>
                    </div>

                    {assignment.assignmentDetails?.timings && assignment.assignmentDetails.timings.length > 0 && (
                        <div>
                            <h3 className="font-semibold mb-2">Schedule</h3>
                            <div className="space-y-2">
                                {assignment.assignmentDetails.timings.map((timing, idx) => (
                                    <div key={idx} className="text-sm text-muted-foreground">
                                        {new Date(timing.date).toLocaleDateString()} • {timing.startTime} - {timing.endTime}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {assignment.assignmentDetails?.files && assignment.assignmentDetails.files.length > 0 && (
                        <div>
                            <h3 className="font-semibold mb-2">Files</h3>
                            <div className="space-y-2">
                                {assignment.assignmentDetails.files.map((file, idx) => (
                                    <a
                                        key={idx}
                                        href={file.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 border rounded hover:bg-muted"
                                    >
                                        <FileText className="h-4 w-4" />
                                        <span className="text-sm">{file.fileName}</span>
                                        <Download className="h-4 w-4 ml-auto" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {assignment.assignmentDetails?.googleDriveLinks && assignment.assignmentDetails.googleDriveLinks.length > 0 && (
                        <div>
                            <h3 className="font-semibold mb-2">Google Drive Links</h3>
                            <div className="space-y-2">
                                {assignment.assignmentDetails.googleDriveLinks.map((link, idx) => (
                                    <a
                                        key={idx}
                                        href={link.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 border rounded hover:bg-muted"
                                    >
                                        <LinkIcon className="h-4 w-4" />
                                        <span className="text-sm">{link.description || link.link}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {canRate && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Star className="h-5 w-5" />
                            Rate Tutor
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {!showRatingForm && !userRating ? (
                            <Button onClick={() => setShowRatingForm(true)}>
                                <Star className="h-4 w-4 mr-2" />
                                Rate This Tutor
                            </Button>
                        ) : showRatingForm ? (
                            <div className="space-y-4">
                                <div>
                                    <Label>Rating (1-5 stars)</Label>
                                    <div className="flex gap-1 mt-2">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setRating(star)}
                                                className="focus:outline-none"
                                            >
                                                <Star
                                                    className={`h-6 w-6 ${
                                                        star <= rating
                                                            ? 'fill-yellow-400 text-yellow-400'
                                                            : 'text-gray-300'
                                                    }`}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="review">Review (optional)</Label>
                                    <Textarea
                                        id="review"
                                        value={review}
                                        onChange={(e) => setReview(e.target.value)}
                                        placeholder="Share your experience..."
                                        rows={4}
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button onClick={handleSubmitRating}>Submit Rating</Button>
                                    <Button variant="outline" onClick={() => setShowRatingForm(false)}>
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        ) : userRating ? (
                            <div className="p-4 border rounded">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="font-medium">Your Rating:</span>
                                    <div className="flex">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`h-4 w-4 ${
                                                    star <= userRating.rating
                                                        ? 'fill-yellow-400 text-yellow-400'
                                                        : 'text-gray-300'
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                                {userRating.review && <p className="text-sm text-muted-foreground">{userRating.review}</p>}
                            </div>
                        ) : null}
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" />
                        Comments
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Textarea
                            placeholder="Add a comment..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows={3}
                        />
                        <Button onClick={handleAddComment} size="sm">
                            Post Comment
                        </Button>
                    </div>

                    <div className="space-y-4 mt-6">
                        {comments.map((comment) => (
                            <div key={comment._id} className="border-l-2 pl-4 space-y-2">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="font-medium">
                                            {comment.userId?.profile?.firstName} {comment.userId?.profile?.lastName}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {new Date(comment.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-sm">{comment.commentText}</p>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                                >
                                    Reply
                                </Button>

                                {replyingTo === comment._id && (
                                    <div className="ml-4 space-y-2">
                                        <Textarea
                                            placeholder="Write a reply..."
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                            rows={2}
                                        />
                                        <div className="flex gap-2">
                                            <Button onClick={() => handleReply(comment._id)} size="sm">
                                                Post Reply
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    setReplyingTo(null);
                                                    setReplyText('');
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {comment.replies && comment.replies.length > 0 && (
                                    <div className="ml-4 space-y-2 mt-2">
                                        {comment.replies.map((reply) => (
                                            <div key={reply._id} className="border-l-2 pl-4 py-2">
                                                <p className="font-medium text-sm">
                                                    {reply.userId?.profile?.firstName} {reply.userId?.profile?.lastName}
                                                </p>
                                                <p className="text-sm text-muted-foreground">{reply.commentText}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}


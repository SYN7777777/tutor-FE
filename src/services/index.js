import api from './api';

/**
 * Authentication Service
 * Handles all auth-related API calls
 */
export const authService = {
    /**
     * Register new user
     */
    register: async (userData) => {
        const { data } = await api.post('/auth/register', userData);
        return data;
    },

    /**
     * Login user
     */
    login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        return data;
    },

    /**
     * Logout user
     */
    logout: async () => {
        const { data } = await api.post('/auth/logout');
        return data;
    },

    /**
     * Get current user
     */
    getCurrentUser: async () => {
        const { data } = await api.get('/auth/me');
        return data;
    },

    /**
     * Refresh access token
     */
    refreshToken: async (refreshToken) => {
        const { data } = await api.post('/auth/refresh', { refreshToken });
        return data;
    },
};

/**
 * User Service
 */
export const userService = {
    getProfile: async () => {
        const { data } = await api.get('/users/profile');
        return data;
    },

    updateProfile: async (profileData) => {
        const { data } = await api.put('/users/profile', profileData);
        return data;
    },

    getTutors: async (params) => {
        const { data } = await api.get('/users/tutors', { params });
        return data;
    },

    getParents: async (params) => {
        const { data } = await api.get('/users/parents', { params });
        return data;
    },

    verifyTutor: async (tutorId, status) => {
        const { data } = await api.put(`/users/${tutorId}/verify`, { status });
        return data;
    },

    toggleActivation: async (userId, isActive) => {
        const { data } = await api.put(`/users/${userId}/activate`, { isActive });
        return data;
    },

    deleteAccount: async () => {
        const { data } = await api.delete('/users/account');
        return data;
    },
};

/**
 * Assignment Service
 */
export const assignmentService = {
    create: async (assignmentData) => {
        const { data } = await api.post('/assignments', assignmentData);
        return data;
    },

    getAll: async (params) => {
        const { data } = await api.get('/assignments', { params });
        return data;
    },

    getById: async (id) => {
        const { data } = await api.get(`/assignments/${id}`);
        return data;
    },

    update: async (id, assignmentData) => {
        const { data } = await api.put(`/assignments/${id}`, assignmentData);
        return data;
    },

    delete: async (id) => {
        const { data } = await api.delete(`/assignments/${id}`);
        return data;
    },

    assignTutor: async (id, assignmentData) => {
        const { data } = await api.post(`/assignments/${id}/assign`, assignmentData);
        return data;
    },

    updateStatus: async (id, statusData) => {
        const { data } = await api.put(`/assignments/${id}/status`, statusData);
        
        // Trigger dashboard refresh for real-time updates
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('assignment-updated'));
            window.dispatchEvent(new CustomEvent('dashboard-refresh'));
        }
        
        return data;
    },

    uploadFiles: async (id, files) => {
        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));

        const { data } = await api.post(`/assignments/${id}/files`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return data;
    },

    addComment: async (id, commentText) => {
        const { data } = await api.post(`/assignments/${id}/comments`, { commentText });
        
        // Trigger dashboard refresh for real-time updates
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('dashboard-refresh'));
        }
        
        return data;
    },

    getComments: async (id, params) => {
        const { data } = await api.get(`/assignments/${id}/comments`, { params });
        return data;
    },

    addRating: async (id, ratingData) => {
        const { data } = await api.post(`/assignments/${id}/ratings`, ratingData);
        
        // Trigger dashboard refresh for real-time updates
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('dashboard-refresh'));
        }
        
        return data;
    },
};

/**
 * Comment Service
 */
export const commentService = {
    addComment: async (assignmentId, commentText, parentCommentId = null) => {
        const { data } = await api.post(`/assignments/${assignmentId}/comments`, {
            commentText,
            parentCommentId,
        });
        return data;
    },

    getComments: async (assignmentId, params) => {
        const { data } = await api.get(`/assignments/${assignmentId}/comments`, { params });
        return data;
    },

    replyToComment: async (commentId, commentText) => {
        const { data } = await api.post(`/comments/${commentId}/reply`, { commentText });
        return data;
    },

    deleteComment: async (commentId) => {
        const { data } = await api.delete(`/comments/${commentId}`);
        return data;
    },
};

/**
 * Rating Service
 */
export const ratingService = {
    addRating: async (assignmentId, rating, review) => {
        const { data } = await api.post(`/assignments/${assignmentId}/ratings`, { rating, review });
        return data;
    },

    getAssignmentRatings: async (assignmentId) => {
        const { data } = await api.get(`/assignments/${assignmentId}/ratings`);
        return data;
    },

    getTutorRatings: async (tutorId, params) => {
        const { data } = await api.get(`/tutors/${tutorId}/ratings`, { params });
        return data;
    },
};

/**
 * Notification Service
 */
export const notificationService = {
    getAll: async (params) => {
        const { data } = await api.get('/notifications', { params });
        return data;
    },

    markAsRead: async (id) => {
        const { data } = await api.put(`/notifications/${id}/read`);
        return data;
    },

    markAllAsRead: async () => {
        const { data } = await api.put('/notifications/read-all');
        return data;
    },

    delete: async (id) => {
        const { data } = await api.delete(`/notifications/${id}`);
        return data;
    },
};

/**
 * Admin Service
 */
export const adminService = {
    getDashboard: async () => {
        const { data } = await api.get('/admin/dashboard');
        return data;
    },

    getManagers: async (params) => {
        const { data } = await api.get('/admin/managers', { params });
        return data;
    },

    createManager: async (managerData) => {
        const { data } = await api.post('/admin/managers', managerData);
        return data;
    },

    updateManager: async (id, managerData) => {
        const { data } = await api.put(`/admin/managers/${id}`, managerData);
        return data;
    },

    deleteManager: async (id) => {
        const { data } = await api.delete(`/admin/managers/${id}`);
        return data;
    },
};

/**
 * Tutor Service
 */
export const tutorService = {
    getDashboard: async () => {
        const { data } = await api.get('/tutor/dashboard');
        return data;
    },
};

/**
 * Parent Service
 */
export const parentService = {
    getDashboard: async () => {
        const { data } = await api.get('/parent/dashboard');
        return data;
    },
};

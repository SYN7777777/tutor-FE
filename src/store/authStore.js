import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '@/services';

/**
 * Authentication Store using Zustand
 * Manages user authentication state globally
 * 
 * Why Zustand?
 * - Simpler than Redux (no boilerplate)
 * - Better performance (no unnecessary re-renders)
 * - Built-in persistence
 * - TypeScript-friendly
 * - Small bundle size
 */
export const useAuthStore = create(
    persist(
        (set, get) => ({
            // State
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            /**
             * Login action
             */
            login: async (email, password) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authService.login(email, password);
                    const { user, tokens } = response.data;

                    // Validate response data
                    if (!user || !tokens || !tokens.accessToken) {
                        throw new Error('Invalid response from server');
                    }

                    // Store tokens in localStorage (for persistence)
                    localStorage.setItem('accessToken', tokens.accessToken);
                    localStorage.setItem('refreshToken', tokens.refreshToken);

                    set({
                        user,
                        accessToken: tokens.accessToken,
                        refreshToken: tokens.refreshToken,
                        isAuthenticated: true,
                        isLoading: false,
                    });

                    return { success: true, user };
                } catch (error) {
                    // Enhanced error handling
                    let errorMessage = 'Login failed. Please try again.';
                    
                    if (error.response) {
                        // Server responded with error
                        errorMessage = error.response.data?.message || error.response.data?.error || errorMessage;
                    } else if (error.request) {
                        // Request made but no response (network error)
                        errorMessage = 'Unable to connect to server. Please check your connection.';
                        console.error('Network error:', error.request);
                    } else {
                        // Something else happened
                        errorMessage = error.message || errorMessage;
                        console.error('Login error:', error);
                    }
                    
                    set({ error: errorMessage, isLoading: false });
                    return { success: false, error: errorMessage };
                }
            },

            /**
             * Register action
             */
            register: async (userData) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authService.register(userData);
                    const { user, tokens } = response.data;

                    localStorage.setItem('accessToken', tokens.accessToken);
                    localStorage.setItem('refreshToken', tokens.refreshToken);

                    set({
                        user,
                        accessToken: tokens.accessToken,
                        refreshToken: tokens.refreshToken,
                        isAuthenticated: true,
                        isLoading: false,
                    });

                    return { success: true };
                } catch (error) {
                    const errorMessage = error.response?.data?.message || 'Registration failed';
                    set({ error: errorMessage, isLoading: false });
                    return { success: false, error: errorMessage };
                }
            },

            /**
             * Logout action
             */
            logout: async () => {
                try {
                    await authService.logout();
                } catch (error) {
                    console.error('Logout error:', error);
                } finally {
                    // Clear everything regardless of API call success
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');

                    set({
                        user: null,
                        accessToken: null,
                        refreshToken: null,
                        isAuthenticated: false,
                        error: null,
                    });
                }
            },

            /**
             * Initialize auth from localStorage
             * Called on app startup
             */
            initializeAuth: async () => {
                const token = localStorage.getItem('accessToken');
                if (!token) {
                    set({ isLoading: false });
                    return;
                }

                set({ isLoading: true });
                try {
                    const response = await authService.getCurrentUser();
                    set({
                        user: response.data.user,
                        accessToken: token,
                        isAuthenticated: true,
                        isLoading: false,
                    });
                } catch (error) {
                    // Token invalid, clear everything
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    set({
                        user: null,
                        accessToken: null,
                        refreshToken: null,
                        isAuthenticated: false,
                        isLoading: false,
                    });
                }
            },

            /**
             * Update user profile in store
             */
            updateUser: (userData) => {
                set((state) => ({
                    user: { ...state.user, ...userData },
                }));
            },

            /**
             * Clear error
             */
            clearError: () => set({ error: null }),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                accessToken: state.accessToken,
                refreshToken: state.refreshToken,
                isAuthenticated: state.isAuthenticated,
            }),
        }
    )
);

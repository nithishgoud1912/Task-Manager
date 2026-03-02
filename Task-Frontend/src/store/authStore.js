import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  // Initialize auth state
  initAuth: async () => {
    try {
      const response = await api.get("/auth/current-user");
      set({
        user: response.data.data,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  // Login
  login: async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    set({
      user: response.data.data.user,
      isAuthenticated: true,
    });
    return response.data;
  },

  // Register
  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  // Logout
  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      set({
        user: null,
        isAuthenticated: false,
      });
    }
  },

  // Resend verification email
  resendVerificationEmail: async (email) => {
    const response = await api.post("/auth/resend-verification", { email });
    return response.data;
  },

  // Update user
  updateUser: (userData) => {
    set({ user: userData });
  },
}));

export default useAuthStore;

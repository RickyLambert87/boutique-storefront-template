import { create } from "zustand";
import axios from "../lib/axios";
import { toast } from "react-hot-toast";

export const useUserStore = create((set) => ({
  user: null,
  loading: false,
  checkingAuth: true,

  signup: async ({ name, email, password, confirmPassword }) => {
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return false;
    }

    set({ loading: true });
    try {
      const res = await axios.post("/auth/signup", { name, email, password });
      set({ user: res.data, loading: false });
      toast.success("Welcome to Little Sprouts & Co");
      return true;
    } catch (error) {
      set({ loading: false });
      toast.error(
        error.response?.data?.message || "Unable to create account right now"
      );
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await axios.post("/auth/login", { email, password });
      set({ user: res.data, loading: false });
      return true;
    } catch (error) {
      set({ loading: false });
      toast.error(
        error.response?.data?.message || "Unable to sign in right now"
      );
      return false;
    }
  },

  logout: async ({ silent = false } = {}) => {
    try {
      await axios.post("/auth/logout");
    } catch (error) {
      if (!silent) {
        toast.error(
          error.response?.data?.message || "An error occurred during sign out"
        );
      }
    } finally {
      set({ user: null });
    }
  },

  checkAuth: async () => {
    set({ checkingAuth: true });
    try {
      const response = await axios.get("/auth/profile");
      set({ user: response.data, checkingAuth: false });
    } catch {
      set({ checkingAuth: false, user: null });
    }
  },

  refreshToken: async () => {
    const response = await axios.post("/auth/refresh-token");
    return response.data;
  },
}));

// Axios interceptor for automatic access-token refresh
let refreshPromise = null;

const SKIP_REFRESH_PATHS = [
  "/auth/login",
  "/auth/signup",
  "/auth/refresh-token",
  "/auth/logout",
];

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url || "";
    const shouldSkip = SKIP_REFRESH_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkip
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = useUserStore
            .getState()
            .refreshToken()
            .finally(() => {
              refreshPromise = null;
            });
        }

        await refreshPromise;
        return axios(originalRequest);
      } catch (refreshError) {
        useUserStore.setState({ user: null });
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data: Record<string, string>) => api.put("/auth/profile", data),
  forgotPassword: (email: string) => api.post("/auth/forgot-password", { email }),
  resetPassword: (token: string, password: string) =>
    api.post("/auth/reset-password", { token, password }),
};

// Resumes & ATS
export const resumeApi = {
  getDashboard: () => api.get("/resumes/dashboard"),
  upload: (file: File) => {
    const form = new FormData();
    form.append("resume", file);
    return api.post("/resumes/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getAll: () => api.get("/resumes"),
  delete: (id: string) => api.delete(`/resumes/${id}`),
  analyze: (data: { resumeId: string; title?: string; jobDescriptionId?: string }) =>
    api.post("/resumes/analyze", data),
  match: (data: {
    resumeId: string;
    jobDescription: string;
    title?: string;
    company?: string;
  }) => api.post("/resumes/match", data),
  getReports: () => api.get("/resumes/reports"),
  getReport: (id: string) => api.get(`/resumes/reports/${id}`),
  deleteReport: (id: string) => api.delete(`/resumes/reports/${id}`),
  generateInsights: (data: { resumeId: string; targetRole?: string }) =>
    api.post("/resumes/insights", data),
  getInsights: () => api.get("/resumes/insights"),
};

// Interviews
export const interviewApi = {
  create: (data: {
    title?: string;
    role: string;
    jobDescription?: string;
    categories?: string[];
    difficulty?: string;
    count?: number;
  }) => api.post("/interviews", data),
  getAll: () => api.get("/interviews"),
  get: (id: string) => api.get(`/interviews/${id}`),
  submitAnswer: (id: string, data: { questionId: string; answer: string }) =>
    api.post(`/interviews/${id}/answer`, data),
  delete: (id: string) => api.delete(`/interviews/${id}`),
};

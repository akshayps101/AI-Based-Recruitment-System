import axiosClient from "./axiosClient";

export const recruitmentApi = {
  async login(payload) {
    const response = await axiosClient.post("/auth/login", payload);
    return response.data;
  },

  async register(payload) {
    const response = await axiosClient.post("/auth/register", payload);
    return response.data;
  },

  async forgotPassword(payload) {
    const response = await axiosClient.post("/auth/forgot-password", payload);
    return response.data;
  },

  async uploadResume(file) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axiosClient.post("/resumes/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  async uploadResumes(files) {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    const response = await axiosClient.post("/resumes/upload-batch", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  async createCandidate(payload) {
    const response = await axiosClient.post("/candidates", payload);
    return response.data;
  },

  async getCandidates() {
    const response = await axiosClient.get("/candidates");
    return response.data;
  },

  async createJob(payload) {
    const response = await axiosClient.post("/jobs", payload);
    return response.data;
  },

  async getJobs() {
    const response = await axiosClient.get("/jobs");
    return response.data;
  },

  async evaluateCandidate(payload) {
    const response = await axiosClient.post("/scoring/evaluate", payload);
    return response.data;
  },

  async sendAnalysisEmail(payload) {
    const response = await axiosClient.post("/notifications/analysis-email", payload);
    return response.data;
  },

  async getScoringHistory() {
    const response = await axiosClient.get("/scoring/history");
    return response.data;
  },

  async scheduleInterview(payload) {
    const response = await axiosClient.post("/scheduler/interviews", payload);
    return response.data;
  },

  async getInterviews() {
    const response = await axiosClient.get("/scheduler/interviews");
    return response.data;
  },

  async getDashboardAnalytics() {
    const response = await axiosClient.get("/analytics/dashboard");
    return response.data;
  },
};

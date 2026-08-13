import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5001/api ",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;  
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export const AuthAPI = {
  register: (payload) => api.post("/auth/register", payload).then((r) => r.data),
  login: (payload) => api.post("/auth/login", payload).then((r) => r.data),
};

export const UserAPI = {
  getDoctors: (specialization) =>
    api.get("/users/doctors", { params: specialization ? { specialization } : {} }).then((r) => r.data),
  getPatients: () => api.get("/users/patients").then((r) => r.data),
  getMe: () => api.get("/users/me").then((r) => r.data),
};

export const AppointmentAPI = {
  list: (status) => api.get("/appointments", { params: status ? { status } : {} }).then((r) => r.data),
  book: (payload) => api.post("/appointments", payload).then((r) => r.data),
  cancel: (id, reason) => api.patch(`/appointments/${id}/cancel`, { reason }).then((r) => r.data),
};

export default api;

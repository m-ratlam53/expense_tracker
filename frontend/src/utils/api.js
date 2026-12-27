import axios from "axios";
import { clearSession, getToken } from "./session";

// Use this instead of axios for every request that needs a logged-in user.
const api = axios.create();

api.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${getToken()}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearSession();
      window.location.assign("/"); // Home sends logged-out users to /login
    }
    return Promise.reject(error);
  }
);

export default api;

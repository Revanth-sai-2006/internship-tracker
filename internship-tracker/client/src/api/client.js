import axios from "axios";

// One Axios instance for the whole app. Errors are turned into a plain message
// so components can just show err.message.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error || "Can't reach the server. Is the API running?";
    return Promise.reject(Object.assign(new Error(message), { details: err.response?.data?.details }));
  }
);

export default api;

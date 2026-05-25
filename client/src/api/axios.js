import axios from "axios";

const url = import.meta.env.VITE_API_URL;
export const apiClient = axios.create({
  baseURL: url,
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  },
);

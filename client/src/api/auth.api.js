import { apiClient } from "./axios.js";

export const loginUser = async (payload) => {
  const { data } = await apiClient.post("/users/login", payload);
  return data;
};

export const registerUser = async (payload) => {
  const { data } = await apiClient.post("/users/register", payload);
  return data;
};

export const logoutUser = async () => {
  const { data } = await apiClient.post("/users/logout");
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await apiClient.get("/users/me");
  return data;
};

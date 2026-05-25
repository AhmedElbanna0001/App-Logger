import { apiClient } from "./axios.js";

export const getApplications = async () => {
  const { data } = await apiClient.get("/applications");
  return data;
};

export const getApplicationByName = async (name) => {
  const { data } = await apiClient.get(`/applications/${encodeURIComponent(name)}`);
  return data;
};

export const createApplication = async (payload) => {
  const { data } = await apiClient.post("/applications", payload);
  return data;
};

export const deleteApplication = async (name) => {
  const { data } = await apiClient.delete(
    `/applications/${encodeURIComponent(name)}`,
  );
  return data;
};

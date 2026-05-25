import { apiClient } from "./axios.js";

export const getApplicationLogs = async (name, params) => {
  const { data } = await apiClient.get(
    `/applications/${encodeURIComponent(name)}/logs`,
    { params },
  );
  return data;
};

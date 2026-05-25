import { useEffect, useState } from "react";
import { getApplicationLogs } from "../api/logs.api.js";

export const useLogs = (name, params) => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getApplicationLogs(name, params);
        setLogs(response.data);
        setPagination(response.pagination);
      } catch (fetchError) {
        setError(fetchError?.response?.data?.message || "Failed to load logs.");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchLogs();
  }, [name, params]);

  return {
    logs,
    pagination,
    isLoading,
    error,
  };
};

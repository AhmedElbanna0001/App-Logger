import { useEffect, useState } from "react";
import {
  createApplication,
  deleteApplication,
  getApplications,
} from "../api/applications.api.js";

export const useApplications = () => {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      setError("");
      const response = await getApplications();
      setApplications(response.data);
    } catch (fetchError) {
      setError(fetchError?.response?.data?.message || "Failed to load applications.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadApplications = async () => {
      await fetchApplications();
    };

    void loadApplications();
  }, []);

  const addApplication = async (payload) => {
    const response = await createApplication(payload);
    setApplications((currentApplications) => [
      response.data,
      ...currentApplications,
    ]);
    return response.data;
  };

  const removeApplication = async (name) => {
    await deleteApplication(name);
    setApplications((currentApplications) =>
      currentApplications.filter((application) => application.name !== name),
    );
  };

  return {
    applications,
    isLoading,
    error,
    setError,
    fetchApplications,
    addApplication,
    removeApplication,
  };
};

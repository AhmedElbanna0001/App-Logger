import { useEffect, useState } from "react";
import { getApplicationByName } from "../api/applications.api.js";

export const useApplicationDetails = (name) => {
  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        setIsLoading(true);
        setError("");
        const response = await getApplicationByName(name);
        setApplication(response.data);
      } catch (fetchError) {
        setError(
          fetchError?.response?.data?.message || "Failed to load application details.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplication();
  }, [name]);

  return {
    application,
    isLoading,
    error,
  };
};

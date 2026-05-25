import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { StatusMessage } from "../components/ui/StatusMessage.jsx";
import { useApplicationDetails } from "../hooks/useApplicationDetails.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { useLogs } from "../hooks/useLogs.js";
import { formatDateTime } from "../lib/format.js";

const levelOptions = ["ALL", "INFO", "WARN", "ERROR"];

const getValidSort = (value) => (value === "count" ? "count" : "recent");
const getValidPage = (value) => {
  const pageNumber = Number.parseInt(value || "1", 10);
  return pageNumber > 0 ? pageNumber : 1;
};
const getValidLevel = (value) =>
  levelOptions.includes(value || "") ? value || "ALL" : "ALL";

export function ApplicationDetailPage() {
  const { name = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { application, isLoading: isApplicationLoading, error: applicationError } =
    useApplicationDetails(name);

  const currentSearch = searchParams.get("search") || "";
  const [searchInput, setSearchInput] = useState(currentSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 400);

  const currentPage = getValidPage(searchParams.get("page"));
  const currentSort = getValidSort(searchParams.get("sort"));
  const currentLevel = getValidLevel(searchParams.get("level"));

  useEffect(() => {
    if (debouncedSearch === currentSearch) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);

    if (debouncedSearch) {
      nextParams.set("search", debouncedSearch);
    } else {
      nextParams.delete("search");
    }

    nextParams.set("page", "1");
    setSearchParams(nextParams, { replace: true });
  }, [currentSearch, debouncedSearch, searchParams, setSearchParams]);

  const logParams = useMemo(() => {
    const params = {
      page: currentPage,
      limit: 10,
      sort: currentSort,
    };

    if (currentLevel !== "ALL") {
      params.level = currentLevel;
    }

    if (debouncedSearch.trim()) {
      params.search = debouncedSearch.trim();
    }

    return params;
  }, [currentLevel, currentPage, currentSort, debouncedSearch]);

  const { logs, pagination, isLoading: isLogsLoading, error: logsError } = useLogs(
    name,
    logParams,
  );

  const updateParams = (updates) => {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "ALL") {
        nextParams.delete(key);
        return;
      }

      nextParams.set(key, String(value));
    });

    setSearchParams(nextParams);
  };

  const handleSortChange = (sort) => {
    updateParams({ sort, page: 1 });
  };

  const handleLevelChange = (level) => {
    updateParams({ level: level === "ALL" ? "" : level, page: 1 });
  };

  const handlePageChange = (page) => {
    updateParams({ page });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <Link to="/" className="text-sm font-medium text-slate-500 transition hover:text-slate-900">
          Back to dashboard
        </Link>

        {isApplicationLoading ? (
          <div className="mt-6">
            <LoadingState label="Loading application details..." />
          </div>
        ) : applicationError ? (
          <div className="mt-6">
            <StatusMessage
              title="Unable to load application"
              message={applicationError}
              tone="error"
            />
          </div>
        ) : (
          <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                Application detail
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
                {application?.name}
              </h1>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Review aggregated logs, adjust sort order, and narrow results with
                filters that map directly to your backend query parameters.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
              <span className="font-medium text-slate-900">Created:</span>{" "}
              {formatDateTime(application?.createdAt)}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Logs</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
              Aggregated application events
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[520px]">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Search message
              </span>
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search log message"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
            </label>

            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Sort logs
              </span>
              <div className="flex rounded-2xl border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => handleSortChange("recent")}
                  className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    currentSort === "recent"
                      ? "bg-slate-950 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Most recent
                </button>
                <button
                  type="button"
                  onClick={() => handleSortChange("count")}
                  className={`flex-1 rounded-xl px-4 py-2 text-sm font-medium transition ${
                    currentSort === "count"
                      ? "bg-slate-950 text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Most occurred
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {levelOptions.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => handleLevelChange(level)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                currentLevel === level
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        {logsError ? (
          <div className="mt-6">
            <StatusMessage title="Unable to load logs" message={logsError} tone="error" />
          </div>
        ) : isLogsLoading ? (
          <div className="mt-6">
            <LoadingState label="Loading logs..." />
          </div>
        ) : logs.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="No logs matched"
              message="Try a different level, search term, or sort view."
            />
          </div>
        ) : (
          <>
            <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-xs uppercase tracking-[0.18em] text-slate-400">
                      <th className="px-4 py-4 font-semibold">Message</th>
                      <th className="px-4 py-4 font-semibold">Level</th>
                      <th className="px-4 py-4 font-semibold">Count</th>
                      <th className="px-4 py-4 font-semibold">First occurrence</th>
                      <th className="px-4 py-4 font-semibold">Last occurrence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {logs.map((log) => (
                      <tr key={log._id} className="align-top">
                        <td className="max-w-xl px-4 py-4 text-sm leading-6 text-slate-700">
                          {log.message}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              log.level === "ERROR"
                                ? "bg-rose-50 text-rose-700"
                                : log.level === "WARN"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-sky-50 text-sky-700"
                            }`}
                          >
                            {log.level}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                          {log.count}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-600">
                          {formatDateTime(log.createdAt)}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-600">
                          {formatDateTime(log.updatedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Page {pagination?.page || 1} of {pagination?.totalPages || 1}
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={!pagination?.hasPrevPage}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={!pagination?.hasNextPage}
                  className="rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

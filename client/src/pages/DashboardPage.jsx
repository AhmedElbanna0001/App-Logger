import { useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { Modal } from "../components/ui/Modal.jsx";
import { StatusMessage } from "../components/ui/StatusMessage.jsx";
import { useApplications } from "../hooks/useApplications.js";
import { formatDateTime } from "../lib/format.js";

export function DashboardPage() {
  const { applications, isLoading, error, addApplication, removeApplication } =
    useApplications();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appName, setAppName] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDeleteName, setPendingDeleteName] = useState("");

  const handleCreateApplication = async (event) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);
      setFormError("");
      await addApplication({ name: appName.trim() });
      setAppName("");
      setIsModalOpen(false);
    } catch (createError) {
      setFormError(
        createError?.response?.data?.message || "Failed to create application.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteApplication = async (name) => {
    const isConfirmed = window.confirm(
      `Delete "${name}"? This action cannot be undone.`,
    );

    if (!isConfirmed) {
      return;
    }

    try {
      setPendingDeleteName(name);
      await removeApplication(name);
    } catch (deleteError) {
      setFormError(
        deleteError?.response?.data?.message || "Failed to delete application.",
      );
    } finally {
      setPendingDeleteName("");
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-[28px] border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-6 py-8 text-white shadow-[0_20px_60px_rgba(15,23,42,0.18)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-300">
              Developer dashboard
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Manage your applications and stay close to every incident.
            </h1>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Create new apps, remove retired ones, and jump into log analysis in a
              single click.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setFormError("");
              setIsModalOpen(true);
            }}
            className="inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
          >
            Create application
          </button>
        </div>
      </section>

      {error ? (
        <StatusMessage title="Unable to load applications" message={error} tone="error" />
      ) : null}

      {formError ? (
        <StatusMessage title="Action needed" message={formError} tone="error" />
      ) : null}

      {isLoading ? (
        <LoadingState label="Loading applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          message="Create your first application to start collecting and reviewing logs."
        />
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {applications.map((application) => (
            <article
              key={application.name}
              className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Application
                  </p>
                  <h2 className="mt-3 text-xl font-semibold text-slate-950">
                    {application.name}
                  </h2>
                </div>
                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                  Active
                </span>
              </div>

              <dl className="mt-6 space-y-3 text-sm text-slate-500">
                <div className="flex items-center justify-between gap-4">
                  <dt>Created</dt>
                  <dd className="text-right text-slate-700">
                    {formatDateTime(application.createdAt)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex items-center justify-between gap-3">
                <Link
                  to={`/apps/${encodeURIComponent(application.name)}`}
                  className="inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  View details
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteApplication(application.name)}
                  disabled={pendingDeleteName === application.name}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {pendingDeleteName === application.name ? "Deleting..." : "Delete"}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {isModalOpen ? (
        <Modal title="Create application" onClose={() => setIsModalOpen(false)}>
          <form className="space-y-5" onSubmit={handleCreateApplication}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Application name
              </span>
              <input
                required
                value={appName}
                onChange={(event) => setAppName(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                placeholder="my-service"
              />
            </label>

            {formError ? (
              <StatusMessage title="Could not create application" message={formError} tone="error" />
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Creating..." : "Create application"}
            </button>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}

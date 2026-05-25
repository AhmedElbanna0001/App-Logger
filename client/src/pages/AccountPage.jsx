import { useState } from "react";
import { StatusMessage } from "../components/ui/StatusMessage.jsx";
import { useAuth } from "../hooks/useAuth.js";

export function AccountPage() {
  const { user } = useAuth();
  const [copyMessage, setCopyMessage] = useState("");

  const handleCopyApiKey = async () => {
    try {
      await navigator.clipboard.writeText(user.apiKey);
      setCopyMessage("API key copied to clipboard.");
      window.setTimeout(() => {
        setCopyMessage("");
      }, 2500);
    } catch {
      setCopyMessage("Unable to copy the API key on this device.");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
          Account
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
          Developer profile
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          Your account is used to manage applications and authenticate dashboard
          access.
        </p>

        <dl className="mt-8 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-400">
              Username
            </dt>
            <dd className="mt-2 text-base font-semibold text-slate-900">
              {user?.username}
            </dd>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <dt className="text-xs uppercase tracking-[0.18em] text-slate-400">
              Email
            </dt>
            <dd className="mt-2 text-base font-semibold text-slate-900">
              {user?.email}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-sky-300">
              API access
            </p>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight">
              Your API key
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyApiKey}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
          >
            Copy key
          </button>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
            API key
          </p>
          <code className="mt-3 block break-all text-sm leading-7 text-sky-100">
            {user?.apiKey}
          </code>
        </div>

        {copyMessage ? (
          <div className="mt-6">
            <StatusMessage
              title="Clipboard"
              message={copyMessage}
              tone="success"
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}

import { Link } from "react-router-dom";

export function AuthLayout({ title, subtitle, alternateText, alternateLink, children }) {
  return (
    <div className="app-grid flex min-h-screen items-center justify-center px-4 py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/70 bg-white/85 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden bg-slate-950 px-10 py-12 text-slate-100 lg:flex lg:flex-col lg:justify-between">
          <div className="max-w-sm">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-300">
              Developer dashboard
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-tight">
              Keep every application and log stream within reach.
            </h1>
            <p className="mt-6 text-sm leading-7 text-slate-300">
              A calm workspace for managing apps, reviewing incidents, and sharing
              API access with confidence.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-300">
              Built for developers who want the essentials to feel polished and
              dependable.
            </p>
          </div>
        </section>

        <section className="px-6 py-8 sm:px-10 sm:py-12">
          <div className="mx-auto w-full max-w-md">
            <Link to="/" className="text-sm font-semibold tracking-wide text-slate-500">
              App Logger
            </Link>
            <h2 className="mt-8 text-3xl font-semibold tracking-tight text-slate-950">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">{subtitle}</p>

            <div className="mt-8">{children}</div>

            <p className="mt-6 text-sm text-slate-500">
              {alternateText}{" "}
              <Link to={alternateLink.href} className="font-semibold text-slate-900">
                {alternateLink.label}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

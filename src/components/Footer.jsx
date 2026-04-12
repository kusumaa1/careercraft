import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#020617] px-6 py-12 text-slate-900 dark:text-white transition-colors duration-200 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-teal-400 to-cyan-400">
                <span className="text-base font-bold text-black">C</span>
              </div>
              <div>
                <h3 className="text-lg font-bold">
                  <span className="text-slate-900 dark:text-white">Career</span>
                  <span className="text-teal-500 dark:text-teal-400">Craft</span>
                </h3>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400">
              AI-powered career guidance platform helping you discover, evaluate, and grow with clarity.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
              Platform
            </h4>
            <ul className="mt-4 space-y-3">
              {[
                { label: "Dashboard", path: "/dashboard" },
                { label: "Career Quiz", path: "/quiz" },
                { label: "Roadmap", path: "/roadmap" },
                { label: "AI Assistant", path: "/assistant" },
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-slate-600 dark:text-slate-400 transition hover:text-teal-500 dark:hover:text-teal-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
              Tools
            </h4>
            <ul className="mt-4 space-y-3">
              {[
                { label: "Resume Analyzer", path: "/resume-analyzer" },
                { label: "Skill Gap Analyzer", path: "/skill-gap" },
                { label: "Analytics", path: "/analytics" },
                { label: "Profile", path: "/profile" },
              ].map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-slate-600 dark:text-slate-400 transition hover:text-teal-500 dark:hover:text-teal-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
              About
            </h4>
            <ul className="mt-4 space-y-3">
              {["Features", "Privacy Policy", "Terms of Service", "Contact"].map(
                (label) => (
                  <li key={label}>
                    <span className="cursor-pointer text-sm text-slate-600 dark:text-slate-400 transition hover:text-teal-500 dark:hover:text-teal-300">
                      {label}
                    </span>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 dark:border-white/10 pt-8 sm:flex-row">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} CareerCraft. All rights reserved.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-600">
            Built with AI · Designed for clarity
          </p>
        </div>
      </div>
    </footer>
  );
}

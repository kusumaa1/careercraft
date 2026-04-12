import { Search, User, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Sun, Moon } from "lucide-react";
import { useState } from "react";

function Navbar({ onSearchClick }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  const goToProfile = () => {
    navigate("/profile");
    setIsMenuOpen(false);
  };

  return (
    <nav
      className="
        sticky top-0 z-[100]
        flex w-full items-center justify-between
        border-b border-slate-200 dark:border-white/10
        bg-white/90 dark:bg-[#0b1220]/90
        px-6 py-4
        shadow-sm dark:shadow-[0_15px_50px_rgba(0,0,0,0.6)]
        backdrop-blur-2xl
        transition-colors duration-200
        md:px-20 md:py-5
      "
    >
      <Link to="/" className="flex shrink-0 items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 md:h-11 md:w-11">
          <span className="text-base font-bold text-black md:text-lg">C</span>
        </div>

        <div className="flex flex-col leading-tight">
          <h1 className="text-xl font-bold tracking-wide md:text-2xl">
            <span className="text-slate-900 dark:text-white">Career</span>
            <span className="text-teal-400">Craft</span>
          </h1>
         <span className="hidden text-[11px] tracking-[0.28em] text-slate-600 dark:text-slate-400 sm:block">
  AI GUIDED CAREER GROWTH
</span>

        </div>
      </Link>

      <div className="hidden items-center gap-8 md:flex">
        {user && (
          <div className="hidden items-center gap-6 lg:flex">
            {[
              { label: "Dashboard", path: "/dashboard" },
              { label: "Quiz", path: "/quiz" },
              { label: "Roadmap", path: "/roadmap" },
              { label: "Assistant", path: "/assistant" },
            ].map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition ${
                  location.pathname === link.path
                    ? "text-teal-600 dark:text-teal-300"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-white"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={onSearchClick}
          className="rounded-full border border-transparent bg-white shadow-sm dark:shadow-none dark:bg-white/5 p-2 transition-all hover:border-teal-400/40 hover:bg-teal-400/10"
        >
          <Search className="h-5 w-5 text-slate-900 dark:text-white" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={toggleTheme}
          className="rounded-full border border-transparent bg-white shadow-sm dark:shadow-none dark:bg-white/5 p-2 transition-all hover:border-teal-400/40 hover:bg-teal-400/10"
        >
          {theme === "dark" ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-slate-800" />}
        </motion.button>

        <div className="flex items-center gap-4">
          {!user ? (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/auth")}
              className="rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 px-5 py-2 text-sm font-semibold text-black transition-all"
            >
              Login / Register
            </motion.button>
          ) : (
            <>
              <button
                onClick={goToProfile}
                className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-4 py-2 text-sm text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:bg-white/[0.08] hover:text-slate-900 dark:text-white"
              >
                <User className="h-4 w-4 text-teal-400" />
                <span className="max-w-[120px] truncate">{user?.name}</span>
              </button>

              <button
                onClick={handleLogout}
                className="rounded-full border border-teal-400/50 px-5 py-2 text-sm text-teal-400 transition-all hover:bg-teal-400 hover:text-black"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 md:hidden">
        <button onClick={onSearchClick} className="text-slate-900 dark:text-white">
          <Search className="h-6 w-6 active:text-teal-400" />
        </button>

        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-1 text-slate-900 dark:text-white">
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 top-[70px] z-[90] flex flex-col bg-[#020617]/98 p-8 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white shadow-sm dark:shadow-none dark:bg-white/5 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-400/20">
                  <User className="text-teal-400" size={24} />
                </div>

                <div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Logged in as</p>
                  <p className="font-bold text-slate-900 dark:text-white">{user?.name || "Guest"}</p>
                </div>
              </div>

              {!user ? (
                <button
                  onClick={() => {
                    navigate("/auth");
                    setIsMenuOpen(false);
                  }}
                  className="w-full rounded-2xl bg-gradient-to-r from-teal-400 to-cyan-400 py-4 font-bold text-black shadow-lg shadow-teal-400/20"
                >
                  Login / Register
                </button>
              ) : (
                <>
                  <button
                    onClick={() => {
                      navigate("/dashboard");
                      setIsMenuOpen(false);
                    }}
                    className="w-full rounded-2xl border border-slate-200 dark:border-white/10 py-4 font-semibold text-slate-900 dark:text-white"
                  >
                    Go to Dashboard
                  </button>

                  <button
                    onClick={goToProfile}
                    className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-white shadow-sm dark:shadow-none dark:bg-white/5 py-4 font-semibold text-slate-900 dark:text-white"
                  >
                    Open Profile
                  </button>

                  {[
                    { label: "Quiz", path: "/quiz" },
                    { label: "Roadmap", path: "/roadmap" },
                    { label: "Assistant", path: "/assistant" },
                    { label: "Resume Analyzer", path: "/resume-analyzer" },
                    { label: "Skill Gap", path: "/skill-gap" },
                    { label: "Analytics", path: "/analytics" },
                  ].map((link) => (
                    <button
                      key={link.path}
                      onClick={() => {
                        navigate(link.path);
                        setIsMenuOpen(false);
                      }}
                      className={`w-full rounded-2xl border py-4 text-left px-5 font-semibold transition ${
                        location.pathname === link.path
                          ? "border-teal-300/30 bg-teal-400/10 text-teal-600 dark:text-teal-300"
                          : "border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                      }`}
                    >
                      {link.label}
                    </button>
                  ))}

                  <button
                    onClick={handleLogout}
                    className="w-full rounded-2xl border border-red-500/30 py-4 font-semibold text-red-400"
                  >
                    Logout
                  </button>

                  <button
                    onClick={() => {
                      toggleTheme();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-white shadow-sm dark:shadow-none dark:bg-white/5 py-4 font-semibold text-slate-900 dark:text-white"
                  >
                    {theme === "dark" ? <><Sun size={18} className="text-amber-400" /> Light Mode</> : <><Moon size={18} /> Dark Mode</>}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default Navbar;

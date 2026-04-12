import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Github,
  Chrome,
  ArrowLeft,
  User,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ParticlesBackground from "../components/ParticlesBackground";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";

function Auth() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  usePageTitle(isLogin ? "Log In" : "Register");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
    setError("");
    setSuccess("");
  };

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleModeChange = (loginMode) => {
    setIsLogin(loginMode);
    setShowPassword(false);
    resetMessages();
  };

  const readResponse = async (res) => {
    const contentType = res.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return res.json();
    }

    const text = await res.text();
    return {
      message: text || "Received a non-JSON response from the server",
    };
  };

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();

    setSubmitting(true);
    resetMessages();

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";

      const payload = isLogin
        ? {
            email: formData.email.trim(),
            password: formData.password,
          }
        : {
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
          };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await readResponse(res);

      if (!res.ok) {
        throw new Error(
          data.message ||
            "Unable to continue. Please check whether the backend is running."
        );
      }

      const userData = data.user || {
        name: formData.name || "User",
        email: formData.email,
      };

      login(userData, data.token || null);

      setSuccess(isLogin ? "Login successful" : "Account created successfully");
      navigate(isLogin ? "/dashboard" : "/onboarding");
    } catch (err) {
      setError(err.message || "Unable to continue. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-4 py-10 pb-[env(safe-area-inset-bottom)] text-slate-900 dark:text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />

      <ParticlesBackground />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-[460px] overflow-hidden rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.95),rgba(15,23,42,0.82))] p-6 shadow-xl dark:shadow-[0_0_60px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition-colors duration-200 md:p-8"
      >
        <div className="pointer-events-none absolute left-1/2 top-0 h-28 w-56 -translate-x-1/2 rounded-full bg-teal-400/10 blur-3xl" />

        <div className="relative z-10 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-teal-500 dark:text-teal-300">
            CareerCraft
          </p>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isLogin ? "Welcome back" : "Create your account"}
          </h1>

          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
            {isLogin
              ? "Log in to continue your career journey with a calmer, focused workspace."
              : "Start building your career path with a guided, personalized experience."}
          </p>
        </div>

        <div className="relative z-10 mt-8 rounded-full border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/[0.03] p-1">
          <div className="relative grid grid-cols-2">
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="absolute inset-y-0 w-1/2 rounded-full bg-slate-900 dark:bg-white"
              style={{ left: isLogin ? "0%" : "50%" }}
            />

            <button
              type="button"
              onClick={() => handleModeChange(true)}
              className={`relative z-10 rounded-full py-3 text-sm font-medium transition-colors ${
                isLogin ? "text-white dark:text-black" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Log In
            </button>

            <button
              type="button"
              onClick={() => handleModeChange(false)}
              className={`relative z-10 rounded-full py-3 text-sm font-medium transition-colors ${
                !isLogin ? "text-white dark:text-black" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Register
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.form
            key={isLogin ? "login" : "register"}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            onSubmit={handleSubmit}
            className="relative z-10 mt-8"
          >
            {!isLogin && (
              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-400">
                  Full Name
                </label>
                <div className="flex items-center rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-4 transition focus-within:border-teal-500 dark:focus-within:border-teal-300">
                  <User className="mr-3 h-5 w-5 shrink-0 text-slate-400 dark:text-slate-400" />
                  <input
                    type="text"
                    required={!isLogin}
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="w-full bg-transparent text-base text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
                    placeholder="John Doe"
                  />
                </div>
              </div>
            )}

            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-400">
                Email Address
              </label>
              <div className="flex items-center rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-4 transition focus-within:border-teal-500 dark:focus-within:border-teal-300">
                <Mail className="mr-3 h-5 w-5 shrink-0 text-slate-400 dark:text-slate-400" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full bg-transparent text-base text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-400">
                Password
              </label>
              <div className="flex items-center rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-4 transition focus-within:border-teal-500 dark:focus-within:border-teal-300">
                <Lock className="mr-3 h-5 w-5 shrink-0 text-slate-400 dark:text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  className="w-full bg-transparent text-base text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="ml-2 shrink-0 text-slate-400 dark:text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {isLogin && (
              <div className="mb-6 text-right">
                <button
                  type="button"
                  onClick={() => alert("Password reset will be available soon. Please contact support.")}
                  className="text-sm text-teal-600 dark:text-teal-300 transition hover:text-teal-700 dark:hover:text-teal-700 dark:text-teal-200"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 rounded-2xl border border-teal-500/20 bg-teal-500/10 px-4 py-3 text-sm text-teal-600 dark:text-teal-300">
                {success}
              </div>
            )}

            <div className="relative">
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-400/15 blur-3xl" />
              <motion.button
                whileHover={{ scale: submitting ? 1 : 1.02 }}
                whileTap={{ scale: submitting ? 1 : 0.98 }}
                type="submit"
                disabled={submitting}
                className="relative w-full rounded-full bg-teal-500 dark:bg-white px-8 py-4 text-sm font-semibold text-white dark:text-black transition hover:bg-teal-600 dark:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting
                  ? isLogin
                    ? "Logging In..."
                    : "Creating Account..."
                  : isLogin
                  ? "Log In"
                  : "Create Account"}
              </motion.button>
            </div>
          </motion.form>
        </AnimatePresence>

        <div className="relative z-10 my-8 flex items-center">
          <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          <span className="px-4 text-[11px] uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">
            Or continue with
          </span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        </div>

        <div className="relative z-10 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => alert("GitHub login coming soon!")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-4 text-sm font-medium text-slate-700 dark:text-white transition hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/[0.06]"
          >
            <Github className="h-5 w-5" />
            GitHub
          </button>

          <button
            type="button"
            onClick={() => alert("Google login coming soon!")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-4 text-sm font-medium text-slate-700 dark:text-white transition hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/[0.06]"
          >
            <Chrome className="h-5 w-5 text-teal-500 dark:text-teal-300" />
            Google
          </button>
        </div>

        <div className="relative z-10 mt-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-500 transition hover:text-teal-600 dark:hover:text-teal-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export default Auth;

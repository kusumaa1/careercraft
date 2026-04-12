import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFound() {
  const navigate = useNavigate();
  usePageTitle("Page Not Found");

  return (
    <div className="relative flex min-h-[80vh] items-center justify-center bg-slate-50 dark:bg-[#020617] px-6 text-slate-900 dark:text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%)]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center"
      >
        <h1 className="text-8xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
            404
          </span>
        </h1>

        <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
          Page not found
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600 dark:text-slate-400">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-slate-100"
          >
            <Home size={16} />
            Go Home
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-6 py-3 text-sm font-medium text-slate-900 dark:text-white backdrop-blur-xl transition hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <ArrowLeft size={16} />
            Go Back
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

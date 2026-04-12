import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function PageHeader({ icon: Icon, badge, title, subtitle, showBack = true, backLabel = "Back" }) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mb-8"
    >
      {showBack && (
        <button
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:bg-white/[0.08] hover:text-slate-900 dark:text-white"
        >
          <ArrowLeft size={16} />
          {backLabel}
        </button>
      )}

      {badge && Icon && (
        <>
          <br />
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-teal-600 dark:text-teal-300 backdrop-blur-xl">
            <Icon size={14} />
            {badge}
          </div>
        </>
      )}

      <h1 className="mt-5 text-3xl font-semibold tracking-tight md:text-5xl">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

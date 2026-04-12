import { motion } from "framer-motion";

export default function GlassCard({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className={`rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-6 backdrop-blur-2xl ${className}`}
    >
      {children}
    </motion.div>
  );
}

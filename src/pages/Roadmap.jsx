import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map,
  CheckCircle2,
  Circle,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Target,
  Trophy,
  Activity,
  ChevronRight,
  Sparkles,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserData } from "../context/UserDataContext";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";

function Roadmap() {
  const navigate = useNavigate();
  const { quizData } = useUserData();
  usePageTitle("Career Roadmap");

  const career = quizData?.career || "Frontend Developer";
  const level = quizData?.level || "Intermediate";

  const [roadmapData, setRoadmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const loadRoadmap = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const res = await fetch(`${API_BASE}/roadmap`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            career,
            level,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load roadmap");
        setRoadmapData(data);
      } catch (error) {
        console.error("Roadmap fetch error:", error);
        setLoadError(error.message || "Unable to load roadmap");
      } finally {
        setLoading(false);
      }
    };

    loadRoadmap();
  }, [career, level]);

  const roadmapSteps = roadmapData?.steps || [];
  const completedCount = roadmapSteps.filter(
    (step) => step.status === "completed"
  ).length;
  const progress = roadmapSteps.length
    ? Math.round((completedCount / roadmapSteps.length) * 100)
    : 0;

  const insights = roadmapData?.insights || {
    currentFocus: {
      title: "Loading insights...",
      desc: "Please wait while we generate your map.",
    },
    recommendedThisWeek: ["Loading..."],
    nextMilestone: "Loading...",
  };

  /* ─── Loading Skeleton ─── */
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#020617] px-4 py-6 md:p-8 lg:p-10">
        <div className="mx-auto max-w-[1600px] animate-pulse">
          <div className="mb-8">
            <div className="h-8 w-32 rounded-full bg-white dark:bg-white/[0.04]" />
            <div className="mt-4 h-10 w-96 rounded-2xl bg-white dark:bg-white/[0.04]" />
          </div>
          <div className="grid gap-6 xl:grid-cols-[1fr_2fr_1fr]">
            <div className="space-y-6">
              <div className="h-64 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
              <div className="h-48 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
            </div>
            <div className="h-[800px] rounded-3xl bg-slate-50 dark:bg-white/[0.02]" />
            <div className="space-y-6">
              <div className="h-56 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
              <div className="h-56 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Main SaaS Dashboard Layout ─── */
  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white">
      {/* SaaS Background Elements */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_0%,rgba(45,212,191,0.06),transparent_40%),radial-gradient(100%_120%_at_50%_100%,rgba(99,102,241,0.04),transparent_40%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px] opacity-20" />

      <main className="relative mx-auto max-w-[1600px] px-4 py-8 md:p-8 lg:p-10">
        {/* Header Section */}
        <header className="mb-10 flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-900 dark:text-white"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/20">
                <Map size={20} />
              </div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                Career Roadmap
              </h1>
            </div>
            <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
              Your personalized, AI-driven trajectory into a{" "}
              <span className="font-semibold text-slate-900 dark:text-white">{career}</span> role from a{" "}
              <span className="font-semibold text-slate-900 dark:text-white">{level}</span> foundation.
            </p>
          </div>

          <AnimatePresence>
            {loadError && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 rounded-xl bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-700 dark:text-amber-200 ring-1 ring-amber-500/20"
              >
                <Activity size={16} />
                Network degraded. Showing secure fallback map.
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Dense 3-Column SaaS Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 xl:grid-cols-[1fr_2fr_1fr] xl:gap-8">
          
          {/* Left Column: Metrics & Actions */}
          <section className="flex flex-col gap-6">
            <BentoCard>
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-400/80">
                Target Pathway
              </p>
              <h2 className="mt-2 text-2xl font-bold leading-tight">
                {career}
              </h2>
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-3 py-1.5 text-sm text-slate-600 dark:text-slate-400">
                <Target size={14} className="text-slate-600 dark:text-slate-400" />
                Current Level: <span className="font-medium text-slate-900 dark:text-white">{level}</span>
              </div>

              <div className="mt-8">
                <div className="mb-2 flex items-end justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Mastery
                  </span>
                  <span className="text-xl font-bold text-slate-900 dark:text-white drop-shadow-md">
                    {progress}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white shadow-sm dark:shadow-none dark:bg-white/5 ring-1 ring-slate-200 dark:ring-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-teal-500 to-cyan-400"
                  />
                </div>
              </div>
            </BentoCard>

            <BentoCard>
              <div className="flex items-center gap-3">
                <BookOpen size={18} className="text-indigo-400" />
                <h3 className="font-semibold text-slate-900 dark:text-white">This Week's Plan</h3>
              </div>
              <ul className="mt-5 flex flex-col gap-3">
                {(insights.recommendedThisWeek || []).map((item, i) => (
                  <motion.li
                    key={i}
                    whileHover={{ x: 4 }}
                    className="group flex flex-col gap-1 rounded-xl bg-slate-50 dark:bg-white/[0.02] p-3 transition-colors hover:bg-white dark:bg-white/[0.04]"
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight size={14} className="text-indigo-400/60 transition-colors group-hover:text-indigo-400" />
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{item}</p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </BentoCard>
          </section>

          {/* Middle Column: The Main Flow (Timeline) */}
          <section className="flex flex-col gap-6 lg:col-span-1 xl:col-span-1 border border-slate-200 dark:border-white/10 rounded-3xl bg-slate-900 dark:bg-[#020617]/50 backdrop-blur-xl p-6 md:p-8 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold">Execution Map</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Sequential milestones for your career.</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-400">
                <Zap size={14} /> AI Generated
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              {roadmapSteps.map((step, index) => (
                <RoadmapStep
                  key={index}
                  step={step}
                  index={index}
                  isLast={index === roadmapSteps.length - 1}
                />
              ))}
            </div>
          </section>

          {/* Right Column: Key Insights & Goals */}
          <section className="flex flex-col gap-6 lg:col-span-2 xl:col-span-1">
            <BentoCard>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400/10 text-teal-400">
                    <Sparkles size={16} />
                  </div>
                  <h3 className="font-semibold">Current Focus</h3>
                </div>
              </div>
              <div className="mt-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] p-4 ring-1 ring-slate-100 dark:ring-white/5">
                <p className="text-base font-medium text-slate-900 dark:text-white">
                  {insights.currentFocus?.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {insights.currentFocus?.desc}
                </p>
              </div>
            </BentoCard>

            <BentoCard>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/10 text-amber-400">
                  <Trophy size={16} />
                </div>
                <h3 className="font-semibold">Next Milestone</h3>
              </div>
              <div className="mt-5 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/5 to-transparent p-6 text-center ring-1 ring-amber-500/10">
                <p className="text-base font-semibold text-slate-900 dark:text-white drop-shadow-sm">
                  {insights.nextMilestone}
                </p>
              </div>
            </BentoCard>

            {/* Quick Action */}
            <button
              onClick={() => navigate("/dashboard")}
              className="group flex w-full flex-col items-center justify-center rounded-3xl bg-slate-50 dark:bg-white/[0.03] p-6 transition-colors hover:bg-slate-100 dark:bg-white/[0.06] ring-1 ring-slate-200 dark:ring-white/10"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-110">
                <ArrowRight size={18} />
              </div>
              <span className="mt-3 text-sm font-semibold text-slate-600 dark:text-slate-400">
                Return to Hub
              </span>
            </button>
          </section>

        </div>
      </main>
    </div>
  );
}

/* ─── Compact SaaS Bento Card ─── */
function BentoCard({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-6 shadow-lg dark:shadow-xl backdrop-blur-md"
    >
      {children}
    </motion.div>
  );
}

/* ─── Roadmap Step Component (Dense List View) ─── */
function RoadmapStep({ step, index, isLast }) {
  const isCompleted = step.status === "completed";
  const isCurrent = step.status === "current";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="group flex gap-4"
    >
      {/* Connector Column */}
      <div className="flex flex-col items-center">
        <div
          className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border shadow-sm transition-transform ${
            isCompleted
              ? "border-teal-500/40 bg-teal-500/20 text-teal-400"
              : isCurrent
              ? "border-teal-400 bg-white/10 text-teal-600 dark:text-teal-300 ring-4 ring-teal-500/10"
              : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#020617] text-slate-600"
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 size={16} />
          ) : isCurrent ? (
            <Circle size={12} className="fill-current text-teal-400/30" />
          ) : (
            <Circle size={12} className="opacity-40" />
          )}
        </div>
        {!isLast && (
          <div
            className={`my-1 w-[2px] grow rounded-full ${
              isCompleted
                ? "bg-gradient-to-b from-teal-500/40 to-teal-500/20"
                : isCurrent
                ? "bg-gradient-to-b from-teal-500/20 to-white/5"
                : "bg-white shadow-sm dark:shadow-none dark:bg-white/5"
            }`}
          />
        )}
      </div>

      {/* Content Block */}
      <div
        className={`mb-4 w-full rounded-2xl border p-5 transition-all ${
          isCurrent
            ? "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] shadow-[0_4px_24px_rgba(45,212,191,0.05)]"
            : "border-transparent hover:bg-white/[0.01]"
        }`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              Phase {index + 1}
            </span>
            <h4
              className={`mt-1 text-lg font-bold ${
                isCompleted || isCurrent ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {step.title}
            </h4>
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
              isCompleted
                ? "bg-teal-500/10 text-teal-400"
                : isCurrent
                ? "bg-teal-400 text-black shadow-sm"
                : "bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-slate-500"
            }`}
          >
            {isCompleted ? "Done" : isCurrent ? "Active" : "Locked"}
          </span>
        </div>

        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{step.desc}</p>

        {step.items && step.items.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {step.items.map((item) => (
              <span
                key={item}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isCompleted
                    ? "bg-teal-500/5 text-teal-600 dark:text-teal-300 ring-1 ring-inset ring-teal-500/20"
                    : isCurrent
                    ? "bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-slate-700 dark:text-slate-200 ring-1 ring-inset ring-slate-200 dark:ring-white/10"
                    : "bg-slate-50 dark:bg-[#020617] text-slate-500"
                }`}
              >
                {item}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default Roadmap;

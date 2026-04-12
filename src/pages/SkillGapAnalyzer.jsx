import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gauge,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Brain,
  Target,
  TrendingUp,
  BarChart3,
  ShieldCheck,
  ChevronDown,
  Briefcase,
  Sparkles,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";
import { fetchSkillGap } from "../services/api";

// Removed static maps to support all domains (Arts, Humanities, Tech, etc.)

function SkillGapAnalyzer() {
  const navigate = useNavigate();
  usePageTitle("Skill Gap Analyzer");

  const [skillGapData, setSkillGapData] = useState(null);
  const [career, setCareer] = useState("Frontend Developer");
  const [userSkills, setUserSkills] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Frontend");
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [analyzeError, setAnalyzeError] = useState("");

  const [debouncedUserSkills, setDebouncedUserSkills] = useState([]);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedUserSkills(userSkills), 600);
    return () => clearTimeout(handler);
  }, [userSkills]);

  useEffect(() => {
    const loadInitialSkillGap = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const data = await fetchSkillGap();

        setSkillGapData(data);
        setCareer(data.career || "Frontend Developer");
        setUserSkills(data.userSkills || []);
        setDebouncedUserSkills(data.userSkills || []);
      } catch (error) {
        console.error("Skill gap fetch error:", error);
        setLoadError(error.message || "Unable to load skill gap data");
      } finally {
        setLoading(false);
      }
    };

    loadInitialSkillGap();
  }, []);

  useEffect(() => {
    if (!career || loading) return;

    const controller = new AbortController();

    const analyzeSkillGap = async () => {
      try {
        setAnalyzing(true);
        setAnalyzeError("");

        const data = await fetchSkillGap({ career, userSkills: debouncedUserSkills });

        setSkillGapData(data);
      } catch (error) {
        if (error.name === "AbortError") return;
        console.error("Skill gap analysis error:", error);
        setAnalyzeError(error.message || "Unable to analyze skill gap");
      } finally {
        setAnalyzing(false);
      }
    };

    analyzeSkillGap();

    return () => controller.abort();
  }, [career, debouncedUserSkills]);

  const requiredSkills = useMemo(() => {
    if (skillGapData?.requiredSkills?.length) return skillGapData.requiredSkills;
    return [];
  }, [skillGapData]);

  const matchedSkills = useMemo(
    () => requiredSkills.filter((skill) => userSkills.includes(skill)),
    [requiredSkills, userSkills]
  );

  const missingSkills = useMemo(() => {
    if (Array.isArray(skillGapData?.missingSkills)) return skillGapData.missingSkills;
    return requiredSkills.filter((skill) => !userSkills.includes(skill));
  }, [requiredSkills, skillGapData, userSkills]);

  const strengthPercentage = useMemo(() => {
    if (typeof skillGapData?.strengthPercentage === "number") {
      return skillGapData.strengthPercentage;
    }
    if (!requiredSkills.length) return 0;
    return Math.round((matchedSkills.length / requiredSkills.length) * 100);
  }, [matchedSkills, requiredSkills, skillGapData]);

  const visibleSkills = useMemo(() => {
    const query = search.trim().toLowerCase();
    // Show user skills and required skills together in the list
    const combined = Array.from(new Set([...userSkills, ...requiredSkills]));
    if (!query) return combined;
    return combined.filter((skill) => skill.toLowerCase().includes(query));
  }, [search, userSkills, requiredSkills]);

  const insights = skillGapData?.insights || {
    summary:
      "Your profile is moving in the right direction, but a few targeted skill upgrades will improve your alignment for this role.",
    currentStrength: matchedSkills[0] || "Core fundamentals",
    topPriority: missingSkills[0] || "Practical execution",
    marketReadiness:
      strengthPercentage >= 80
        ? "High"
        : strengthPercentage >= 55
        ? "Moderate"
        : "Early Stage",
  };

  const roleBenchmarks = skillGapData?.roleBenchmarks || [
    { label: "Core Skills", value: Math.min(strengthPercentage + 8, 100) },
    { label: "Tools & Ecosystem", value: Math.max(strengthPercentage - 5, 0) },
    { label: "Practical Readiness", value: Math.max(strengthPercentage - 12, 0) },
    { label: "Hiring Competency", value: Math.max(strengthPercentage - 18, 0) },
  ];

  const fitComparison = useMemo(() => {
    const expected = 78;
    return {
      current: strengthPercentage,
      expected,
      gap: Math.max(expected - strengthPercentage, 0),
    };
  }, [strengthPercentage]);

  const selectedSkillsPreview = useMemo(() => userSkills.slice(0, 5), [userSkills]);

  const toggleSkill = (skill) => {
    setUserSkills((prev) =>
      prev.includes(skill)
        ? prev.filter((item) => item !== skill)
        : [...prev, skill]
    );
  };

  /* ─── Loading Skeleton ─── */
  if (loading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-[1600px] animate-pulse">
          <div className="mb-8">
            <div className="h-8 w-32 rounded-full bg-white dark:bg-white/[0.04]" />
            <div className="mt-4 h-10 w-96 rounded-2xl bg-white dark:bg-white/[0.04]" />
          </div>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 xl:grid-cols-[1fr_2fr_1fr] xl:gap-8">
            <div className="space-y-6">
              <div className="h-80 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
              <div className="h-64 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
            </div>
            <div className="space-y-6">
              <div className="h-[500px] rounded-3xl bg-slate-50 dark:bg-white/[0.02]" />
              <div className="h-[400px] rounded-3xl bg-slate-50 dark:bg-white/[0.02]" />
            </div>
            <div className="space-y-6">
              <div className="h-64 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
              <div className="h-64 rounded-3xl bg-slate-50 dark:bg-white/[0.03]" />
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  /* ─── Main SaaS Dashboard Grid ─── */
  return (
    <PageShell>
      <div className="relative mx-auto max-w-[1600px]">
        
        {/* Header */}
        <header className="mb-8 flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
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
                <Gauge size={20} />
              </div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                Skill Intelligence
              </h1>
            </div>
            <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
              Correlate your active skills against deep market signals and real-world expected competency baselines.
            </p>
          </div>

          <AnimatePresence>
            {loadError && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="mt-4 flex max-w-sm items-center gap-2 rounded-xl bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-200 ring-1 ring-amber-500/20"
              >
                <Activity size={16} className="shrink-0" />
                <span>{loadError}. Using offline fallback.</span>
              </motion.div>
            )}
            {analyzeError && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="mt-4 flex max-w-sm items-center gap-2 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 ring-1 ring-red-500/20"
              >
                <AlertCircle size={16} className="shrink-0" />
                <span>Analysis error. Fallback invoked.</span>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* 3-Column Dense Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 xl:grid-cols-[1fr_2fr_1fr] xl:gap-8">
          
          {/* LEFT COLUMN: Controls & Selections */}
          <aside className="flex flex-col gap-6 lg:sticky lg:top-8">
            <BentoCard>
              <div className="mb-5 flex flex-col gap-1.5">
                <FieldLabel>Target Trajectory</FieldLabel>
                <div className="relative w-full">
                  <input
                    type="text"
                    value={career}
                    onChange={(e) => setCareer(e.target.value)}
                    placeholder="e.g. Marketing Manager, Data Scientist..."
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-[#0a101d] px-4 py-3 text-sm font-medium text-slate-900 dark:text-white shadow-inner outline-none transition focus:border-white/20"
                  />
                </div>
              </div>

              <hr className="my-6 border-slate-200 dark:border-white/10" />
              
              <div className="flex flex-col gap-1.5">
                <FieldLabel>Skill Inventory Matrix</FieldLabel>
                <div className="space-y-3">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && search.trim()) {
                        e.preventDefault();
                        if (!userSkills.includes(search.trim())) {
                          toggleSkill(search.trim());
                        }
                        setSearch("");
                      }
                    }}
                    placeholder="Search or add custom skill (press Enter)..."
                    className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-[#0a101d] px-4 py-2.5 text-sm text-slate-600 dark:text-slate-400 shadow-inner outline-none transition placeholder:text-slate-500 focus:border-white/20"
                  />
                  
                  <div className="h-[280px] overflow-y-auto rounded-xl border border-slate-200 dark:border-white/10 bg-white/[0.01] p-2 custom-scrollbar">
                    <div className="grid gap-1">
                      {visibleSkills.length > 0 ? (
                        visibleSkills.map((skill) => {
                          const active = userSkills.includes(skill);
                          return (
                            <button
                              key={skill}
                              onClick={() => toggleSkill(skill)}
                              className={`group flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-all ${
                                active
                                  ? "bg-teal-500/10 text-teal-700 dark:text-teal-200"
                                  : "text-slate-600 dark:text-slate-400 hover:bg-white dark:bg-white/[0.04] hover:text-slate-600 dark:text-slate-400"
                              }`}
                            >
                              <span className="font-medium">{skill}</span>
                              <div
                                className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                                  active
                                    ? "border-teal-500 bg-teal-500"
                                    : "border-slate-600 bg-slate-200 dark:bg-slate-800/50 group-hover:border-slate-500"
                                }`}
                              >
                                {active && <CheckCircle2 size={12} className="text-[#020617]" />}
                              </div>
                            </button>
                          );
                        })
                      ) : (
                        <p className="p-4 text-center text-xs text-slate-500">No skills match search</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </BentoCard>

            <BentoCard>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase size={16} className="text-slate-600 dark:text-slate-400" />
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Active Stack
                  </h3>
                </div>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-900 dark:text-white">
                  {userSkills.length} Total
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedSkillsPreview.length > 0 ? (
                  selectedSkillsPreview.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-[10px] bg-slate-100 dark:bg-white/[0.06] px-3 py-1.5 text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 ring-1 ring-inset ring-slate-200 dark:ring-white/10"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    Begin ticking skills above to populate stack.
                  </p>
                )}
                {userSkills.length > 5 && (
                  <span className="rounded-[10px] border border-dashed border-white/20 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
                    +{userSkills.length - 5}
                  </span>
                )}
              </div>
            </BentoCard>
          </aside>

          {/* MIDDLE COLUMN: Core Stage Array */}
          <section className="flex flex-col gap-6 lg:col-span-1 xl:col-span-1 border border-slate-200 dark:border-white/10 rounded-3xl bg-[#020617]/50 backdrop-blur-xl p-6 md:p-8 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-400">
                  <Brain size={12} />
                  AI Synthesis
                  {analyzing && <span className="ml-1 animate-pulse">Computing...</span>}
                </div>
                <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white drop-shadow-sm">
                  {career}
                </h2>
              </div>
              
              {/* Giant Metric Radial Context */}
              <div className="relative flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-[radial-gradient(100%_100%_at_50%_0%,rgba(45,212,191,0.2),transparent_100%)] shadow-inner ring-1 ring-slate-100 dark:ring-white/5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Score</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-white">{strengthPercentage}</span>
              </div>
            </div>

            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400">
              {insights.summary}
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3">
              <StatCard title="Key Strength" value={insights.currentStrength} icon={ShieldCheck} />
              <StatCard title="Priority Gap" value={insights.topPriority} icon={Target} color="amber" />
              <StatCard title="Market Ready" value={insights.marketReadiness} icon={TrendingUp} />
            </div>

            {/* Gap Breakdown Split Base */}
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <div className="rounded-[20px] bg-teal-500/5 p-5 ring-1 ring-teal-500/20">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-teal-400" />
                    <h3 className="text-sm font-bold text-teal-700 dark:text-teal-200">Matching Assets</h3>
                  </div>
                  <span className="text-xs font-bold text-teal-400">{matchedSkills.length}</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {matchedSkills.length > 0 ? (
                    matchedSkills.slice(0, 6).map((skill) => (
                      <div key={skill} className="rounded-xl bg-teal-950/40 p-2.5 text-xs font-medium text-teal-100 ring-1 ring-teal-500/20">
                        {skill}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-teal-400/50">Awaiting correlation.</p>
                  )}
                  {matchedSkills.length > 6 && (
                    <p className="mt-1 flex justify-center text-[10px] font-bold uppercase text-teal-500">
                      + {matchedSkills.length - 6} Hidden
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-[20px] bg-red-500/5 p-5 ring-1 ring-red-500/20">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={16} className="text-red-400" />
                    <h3 className="text-sm font-bold text-red-200">Deficits</h3>
                  </div>
                  <span className="text-xs font-bold text-red-400">{missingSkills.length}</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {missingSkills.length > 0 ? (
                    missingSkills.slice(0, 6).map((skill) => (
                      <div key={skill} className="rounded-xl bg-red-950/40 p-2.5 text-xs font-medium text-red-100 ring-1 ring-red-500/20">
                        {skill}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-red-400/50">Flawless match!</p>
                  )}
                  {missingSkills.length > 6 && (
                    <p className="mt-1 flex justify-center text-[10px] font-bold uppercase text-red-500">
                      + {missingSkills.length - 6} Hidden
                    </p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="mt-8 border-t border-slate-200 dark:border-white/10 pt-6">
              <SectionTitle title="Core Requirement Registry" />
              <div className="mt-4 flex flex-wrap gap-2">
                {requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-slate-50 dark:bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 ring-1 ring-inset ring-slate-100 dark:ring-white/5"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            
          </section>

          {/* RIGHT COLUMN: Benchmarks & Action Context */}
          <section className="flex flex-col gap-6 lg:col-span-2 xl:col-span-1">
            <BentoCard>
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 size={18} className="text-teal-600 dark:text-teal-300" />
                  <h3 className="font-semibold tracking-tight text-slate-900 dark:text-white">
                    Benchmarking Data
                  </h3>
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-500">
                  <Zap size={10} className="text-amber-400" /> Live
                </div>
              </div>

              <div className="space-y-6">
                {roleBenchmarks.map((item, idx) => (
                  <MetricBar key={item.label} label={item.label} value={item.value} delay={idx * 0.1} />
                ))}
              </div>
            </BentoCard>

            <BentoCard>
              <div className="mb-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Analytical Outcome
                </p>
                <h3 className="mt-2 text-lg font-bold leading-tight text-slate-900 dark:text-white">
                  Trajectory Alignment
                </h3>
              </div>

              <div className="mb-5 space-y-4">
                <ComparisonRow label="Current Aptitude" value={fitComparison.current} />
                <ComparisonRow label={`Expected ${career} Baseline`} value={fitComparison.expected} faded />
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-4 text-center shadow-inner">
                <p className="text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
                  {fitComparison.gap === 0
                    ? "Exceptional! Your profile aligns entirely with the expected baseline. Prepare to scale."
                    : `You require an estimated +${fitComparison.gap}% surge in core competencies to match industry thresholds.`}
                </p>
              </div>
            </BentoCard>

            <BentoCard>
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 pb-4">
                <Sparkles size={16} className="text-cyan-400" />
                <h3 className="font-bold text-slate-900 dark:text-white">Execution Node</h3>
              </div>
              <div className="mt-5 space-y-4">
                <p className="rounded-xl border border-teal-500/10 bg-teal-500/5 p-4 text-sm font-medium leading-6 text-teal-100 shadow-inner">
                  Focus your upcoming cycle primarily on <strong className="text-slate-900 dark:text-white drop-shadow-md">{insights.topPriority}</strong> to immediately narrow your largest tactical deficit.
                </p>
              </div>
            </BentoCard>
          </section>

        </div>
      </div>
    </PageShell>
  );
}

/* ─── Atomic Components ─── */
function PageShell({ children }) {
  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_0%,rgba(45,212,191,0.06),transparent_40%),radial-gradient(100%_120%_at_50%_100%,rgba(99,102,241,0.04),transparent_40%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px] opacity-20" />
      <div className="relative px-4 py-8 md:p-8 lg:p-10">{children}</div>
    </div>
  );
}

function BentoCard({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] p-6 shadow-lg dark:shadow-xl backdrop-blur-md md:p-7"
    >
      {children}
    </motion.div>
  );
}

function SelectWrap({ children }) {
  return (
    <div className="relative w-full">
      {children}
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
      />
    </div>
  );
}

function FieldLabel({ children }) {
  return <label className="text-[11px] font-bold uppercase tracking-widest text-slate-500">{children}</label>;
}

function SectionTitle({ title }) {
  return <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">{title}</h4>;
}

function StatCard({ title, value, icon: Icon, color = "teal" }) {
  const isAmber = color === "amber";
  return (
    <div className="rounded-[20px] bg-slate-50 dark:bg-white/[0.02] p-4 ring-1 ring-slate-100 dark:ring-white/5 transition-colors hover:bg-white dark:bg-white/[0.04]">
      <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${isAmber ? 'bg-amber-500/10 text-amber-400' : 'bg-teal-500/10 text-teal-400'}`}>
        <Icon size={14} />
      </div>
      <p className="mt-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">
        {title}
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white drop-shadow-sm">{value}</p>
    </div>
  );
}

function MetricBar({ label, value, delay = 0 }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400">{label}</span>
        <span className="text-sm font-bold text-slate-900 dark:text-white drop-shadow-sm">{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ring-1 ring-inset ring-black/20">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, delay, ease: "easeOut" }}
          className="h-full rounded-full bg-[linear-gradient(90deg,#5eead4,#06b6d4)]"
        />
      </div>
    </div>
  );
}

function ComparisonRow({ label, value, faded = false }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className={`text-xs font-bold tracking-wide ${faded ? "text-slate-500" : "text-slate-900 dark:text-white drop-shadow-sm"}`}>{label}</span>
        <span className="text-sm font-bold text-slate-900 dark:text-white">{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8 }}
          className={`h-full rounded-full ${
            faded ? "bg-white/20" : "bg-gradient-to-r from-teal-400 to-cyan-500"
          }`}
        />
      </div>
    </div>
  );
}

export default SkillGapAnalyzer;

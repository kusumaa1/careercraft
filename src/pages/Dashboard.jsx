import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Target,
  Sparkles,
  FileText,
  ArrowRight,
  CheckCircle2,
  Activity,
  Trophy,
  BarChart3,
  Gauge,
  GitCompare,
  Lightbulb,
  BookOpen,
  Wrench,
  FolderCode,
  Newspaper,
  Quote,
  Calendar,
  ListChecks,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { useUserData } from "../context/UserDataContext";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";
import { fetchDashboard } from "../services/api";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const resourceIcons = {
  course: BookOpen,
  article: Newspaper,
  project: FolderCode,
  tool: Wrench,
};

const tipCategoryColors = {
  learning: "from-blue-400/20 to-indigo-400/20",
  networking: "from-purple-400/20 to-pink-400/20",
  portfolio: "from-teal-400/20 to-cyan-400/20",
  skills: "from-amber-400/20 to-orange-400/20",
  mindset: "from-emerald-400/20 to-green-400/20",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { quizData } = useUserData();
  usePageTitle("Dashboard");

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const data = await fetchDashboard({
        career: quizData?.career || "",
        level: quizData?.level || "",
      });

      setDashboardData(data);
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      setLoadError(error.message || "Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [quizData]);

  const user = useMemo(() => {
    return {
      name: dashboardData?.user?.name || "User",
      career:
        dashboardData?.user?.career ||
        quizData?.career ||
        "Frontend Developer",
      matchScore: dashboardData?.user?.matchScore ?? 78,
      roadmapProgress: dashboardData?.user?.roadmapProgress ?? 40,
      quizLevel:
        dashboardData?.user?.quizLevel || quizData?.level || "Intermediate",
      resumeScore: dashboardData?.user?.resumeScore ?? 72,
      skillGapScore: dashboardData?.user?.skillGapScore ?? 68,
    };
  }, [dashboardData, quizData]);

  const industry = dashboardData?.industry || "Technology";

  const goals = dashboardData?.goals?.length
    ? dashboardData.goals
    : ["Career Transition", "Learn New Skills"];

  const skills = dashboardData?.skills?.length
    ? dashboardData.skills
    : ["React", "JavaScript", "Problem Solving"];

  const insights = dashboardData?.insights?.length
    ? dashboardData.insights
    : [
        "Strengthen your current role-specific fundamentals.",
        "Build one practical project aligned with your target career.",
        "Improve your resume and portfolio clarity this week.",
        "Practice explaining your work to non-technical audiences.",
      ];

  const recentActivity = dashboardData?.recentActivity?.length
    ? dashboardData.recentActivity
    : [
        "Completed onboarding",
        "Updated profile preferences",
        "Prepared dashboard insights",
        "Viewed career roadmap",
      ];

  const analytics = dashboardData?.analytics?.length
    ? dashboardData.analytics
    : [
        { label: "Career Match", value: user.matchScore },
        { label: "Roadmap", value: user.roadmapProgress },
        { label: "Resume", value: user.resumeScore },
        { label: "Skill Gap", value: user.skillGapScore },
      ];

  const gapSummary = dashboardData?.skillGapPreview?.length
    ? dashboardData.skillGapPreview
    : [
        { label: "Core Concepts", state: "strong" },
        { label: "Practical Work", state: "moderate" },
        { label: "Portfolio Depth", state: "missing" },
        { label: "Problem Solving", state: "strong" },
        { label: "Communication", state: "moderate" },
      ];

  const careerComparison = dashboardData?.careerComparison?.length
    ? dashboardData.careerComparison
    : [
        { label: user.career, value: user.matchScore, active: true },
        { label: "Backend Developer", value: 61, active: false },
        { label: "Data Analyst", value: 54, active: false },
      ];

  const dailyTip = dashboardData?.dailyTip || {
    title: "Build something today",
    description:
      "Start a small project that uses one skill you're currently learning. Even 30 minutes compounds over time.",
    category: "portfolio",
  };

  const weeklyFocus = dashboardData?.weeklyFocus || {
    title: "Strengthen fundamentals",
    tasks: [
      "Review core concepts for 30 min",
      "Complete one coding challenge",
      "Read one industry article",
    ],
    progress: 35,
  };

  const recommendedResources = dashboardData?.recommendedResources?.length
    ? dashboardData.recommendedResources
    : [
        {
          title: "FreeCodeCamp",
          type: "course",
          reason: "Comprehensive free coding curriculum",
        },
        {
          title: "Build a Portfolio Website",
          type: "project",
          reason: "Showcase your work to employers",
        },
        {
          title: "Tech Interview Handbook",
          type: "article",
          reason: "Structured interview preparation",
        },
      ];

  const motivationalQuote = dashboardData?.motivationalQuote || {
    text: "The expert in anything was once a beginner.",
    author: "Helen Hayes",
  };

  /* ─── Loading skeleton ─── */
  if (loading) {
    return (
      <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white transition-colors duration-200 md:px-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%)]" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-8">
            <div className="h-8 w-32 animate-pulse rounded-full bg-slate-100 dark:bg-white/[0.06]" />
            <div className="mt-5 h-12 w-80 animate-pulse rounded-2xl bg-slate-100 dark:bg-white/[0.06]" />
            <div className="mt-3 h-6 w-96 animate-pulse rounded-xl bg-white dark:bg-white/[0.04]" />
          </div>
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 space-y-6 xl:col-span-8">
              <div className="h-56 animate-pulse rounded-[28px] bg-white dark:bg-white/[0.04]" />
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-[24px] bg-white dark:bg-white/[0.04]"
                    style={{ animationDelay: `${i * 100}ms` }}
                  />
                ))}
              </div>
              <div className="h-48 animate-pulse rounded-[28px] bg-white dark:bg-white/[0.04]" />
            </div>
            <div className="col-span-12 space-y-6 xl:col-span-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-[28px] bg-white dark:bg-white/[0.04]"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Main dashboard ─── */
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white md:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%),linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-teal-600 dark:text-teal-300 backdrop-blur-xl">
              <Sparkles size={14} />
              Dashboard
            </div>

            <button
              onClick={fetchDashboard}
              disabled={loading}
              className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-xs text-slate-500 dark:text-slate-400 transition hover:bg-slate-100 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              <span className="hidden md:inline">Refresh</span>
            </button>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-5xl">
            {getGreeting()},{" "}
            <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
              {user.name}
            </span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
            Track your growth in{" "}
            <span className="text-slate-800 dark:text-slate-300">{industry}</span>, understand your
            current standing, and use AI-guided insights to decide what to do
            next.
          </p>

          {loadError && (
            <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-200">
              {loadError}. Showing fallback values where needed.
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-12 gap-6">
          {/* ─── Left column ─── */}
          <div className="col-span-12 space-y-6 xl:col-span-8">
            {/* Hero card */}
            <GlassCard delay={0}>
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-teal-600 dark:text-teal-300">
                    Career Match
                  </p>
                  <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-4xl">
                    {user.career}
                  </h2>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
                    {dashboardData?.heroText ||
                      "Your profile is moving in the right direction. Focus next on practical projects and missing technical capabilities."}
                  </p>
                </div>

                <ProgressRing value={user.matchScore} size={80} />
              </div>

              <div className="mt-8">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-400">Overall Match Score</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {user.matchScore}%
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${user.matchScore}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full bg-[linear-gradient(90deg,#5eead4,#67e8f9)]"
                  />
                </div>
              </div>
            </GlassCard>

            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard
                title="Roadmap"
                value={`${user.roadmapProgress}%`}
                icon={ArrowRight}
                delay={0.1}
              />
              <StatCard
                title="Quiz Level"
                value={user.quizLevel}
                icon={Target}
                delay={0.15}
              />
              <StatCard
                title="Resume"
                value={`${user.resumeScore}%`}
                icon={FileText}
                delay={0.2}
              />
              <StatCard
                title="Skill Gap"
                value={`${user.skillGapScore}%`}
                icon={Gauge}
                delay={0.25}
              />
            </div>

            {/* Daily Tip + Weekly Focus */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <GlassCard delay={0.1}>
                <div className="mb-5 flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${
                      tipCategoryColors[dailyTip.category] ||
                      tipCategoryColors.learning
                    } text-teal-600 dark:text-teal-300`}
                  >
                    <Lightbulb size={18} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      Daily Tip
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.15em] text-slate-500">
                      {dailyTip.category}
                    </p>
                  </div>
                </div>

                <h4 className="text-sm font-medium text-slate-900 dark:text-white">
                  {dailyTip.title}
                </h4>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                  {dailyTip.description}
                </p>
              </GlassCard>

              <GlassCard delay={0.15}>
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                    <Calendar size={18} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      Weekly Focus
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {weeklyFocus.title}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-teal-600 dark:text-teal-300">
                    {weeklyFocus.progress}%
                  </span>
                </div>

                <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${weeklyFocus.progress}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400"
                  />
                </div>

                <div className="space-y-2.5">
                  {weeklyFocus.tasks.map((task, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400"
                    >
                      <ListChecks size={14} className="shrink-0 text-teal-400/50" />
                      <span>{task}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Quick Actions */}
            <GlassCard delay={0.2}>
              <div className="mb-6">
                <h3 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Quick Actions
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
                  Open the tools that directly improve your readiness.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                <Action
                  label="Take Quiz"
                  icon={Target}
                  onClick={() => navigate("/quiz")}
                />
                <Action
                  label="Roadmap"
                  icon={ArrowRight}
                  onClick={() => navigate("/roadmap")}
                />
                <Action
                  label="Resume"
                  icon={FileText}
                  onClick={() => navigate("/resume-analyzer")}
                />
                <Action
                  label="AI Assistant"
                  icon={Sparkles}
                  onClick={() => navigate("/assistant")}
                />
                <Action
                  label="Skill Gap"
                  icon={Gauge}
                  onClick={() => navigate("/skill-gap")}
                />
                <Action
                  label="Analytics"
                  icon={BarChart3}
                  onClick={() => navigate("/analytics")}
                />
              </div>
            </GlassCard>

            {/* Skill Gap + Progress Analytics */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <GlassCard delay={0.25}>
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                    <Gauge size={18} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                      Skill Gap Summary
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Required skills vs your current strengths
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {gapSummary.map((item) => (
                    <SkillState
                      key={item.label}
                      label={item.label}
                      state={item.state}
                    />
                  ))}
                </div>
              </GlassCard>

              <GlassCard delay={0.3}>
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                    <BarChart3 size={18} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                      Progress Analytics
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Metrics shaping your career readiness
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {analytics.map((item) => (
                    <MetricBar
                      key={item.label}
                      label={item.label}
                      value={item.value}
                    />
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Recommended Resources */}
            <GlassCard delay={0.35}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    Recommended For You
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    AI-picked resources based on your profile
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {recommendedResources.map((resource) => {
                  const Icon = resourceIcons[resource.type] || BookOpen;
                  return (
                    <motion.div
                      key={resource.title}
                      whileHover={{ y: -3 }}
                      className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4 transition hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                    >
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                        <Icon size={16} />
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {resource.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {resource.reason}
                      </p>
                      <span className="mt-2 inline-block rounded-full bg-slate-100 dark:bg-white/[0.06] px-2 py-0.5 text-[10px] uppercase tracking-wider text-slate-500">
                        {resource.type}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </GlassCard>
          </div>

          {/* ─── Right column ─── */}
          <div className="col-span-12 space-y-6 xl:col-span-4">
            {/* Current Snapshot */}
            <GlassCard delay={0.05}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                  <Trophy size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    Current Snapshot
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your present learning position
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <InfoRow label="Career Path" value={user.career} />
                <InfoRow label="Quiz Level" value={user.quizLevel} />
                <InfoRow
                  label="Roadmap Progress"
                  value={`${user.roadmapProgress}%`}
                />
              </div>
            </GlassCard>

            {/* AI Insights */}
            <GlassCard delay={0.1}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/10 to-cyan-400/10 text-teal-600 dark:text-teal-300">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    AI Insights
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    High-impact next steps
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {insights.map((item, i) => (
                  <InsightItem key={i} text={item} index={i} />
                ))}
              </div>
            </GlassCard>

            {/* Direction + Goals + Skills */}
            <GlassCard delay={0.15}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                  <Target size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    Your Direction
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Based on your onboarding choices
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <InfoRow label="Industry" value={industry} />
              </div>

              <div className="mt-5">
                <p className="mb-3 text-xs uppercase tracking-[0.18em] text-slate-500">
                  Goals
                </p>
                <div className="flex flex-wrap gap-2">
                  {goals.map((goal) => (
                    <span
                      key={goal}
                      className="rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-3 py-2 text-xs text-slate-600 dark:text-slate-400"
                    >
                      {goal}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-3 text-xs uppercase tracking-[0.18em] text-slate-500">
                  Skills
                </p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-teal-400/20 bg-teal-400/[0.06] px-3 py-2 text-xs text-teal-600 dark:text-teal-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </GlassCard>

            {/* Recent Activity */}
            <GlassCard delay={0.2}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                  <Activity size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    Recent Activity
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Your latest updates</p>
                </div>
              </div>

              <div className="space-y-3">
                {recentActivity.map((item, i) => (
                  <ActivityItem key={i} text={item} />
                ))}
              </div>
            </GlassCard>

            {/* Career Comparison */}
            <GlassCard delay={0.25}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-600 dark:text-teal-300">
                  <GitCompare size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    Career Comparison
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your alignment across roles
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {careerComparison.map((item) => (
                  <ComparisonRow
                    key={item.label}
                    label={item.label}
                    value={item.value}
                    active={item.active}
                  />
                ))}
              </div>
            </GlassCard>

            {/* Motivational Quote */}
            <GlassCard delay={0.3}>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400/10 to-purple-400/10 text-indigo-500 dark:text-indigo-300">
                  <Quote size={16} />
                </div>
                <div>
                  <p className="text-sm italic leading-6 text-slate-600 dark:text-slate-400">
                    "{motivationalQuote.text}"
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    — {motivationalQuote.author}
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Reusable Sub-components ───

function GlassCard({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-[28px] border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-white/[0.03] p-6 backdrop-blur-md md:p-8 ${className}`}
    >
      {children}
    </motion.div>
  );
}

function StatCard({ title, value, icon: Icon, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      className="flex flex-col justify-between rounded-[24px] border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-white/[0.03] p-5 backdrop-blur-md"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/[0.06] text-teal-600 dark:text-teal-300">
          <Icon size={16} />
        </div>
      </div>
      <div>
        <p className="text-sm text-slate-600 dark:text-slate-400">{title}</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{value}</p>
      </div>
    </motion.div>
  );
}

function ProgressRing({ value, size }) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="h-full w-full -rotate-90 transform" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-white/10"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#gradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ strokeDasharray: circumference }}
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5eead4" />
            <stop offset="100%" stopColor="#67e8f9" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold text-slate-900 dark:text-white">{value}</span>
      </div>
    </div>
  );
}

function MetricBar({ label, value }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="text-slate-600 dark:text-slate-400">{label}</span>
        <span className="font-medium text-slate-900 dark:text-white">{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400"
        />
      </div>
    </div>
  );
}

function InsightItem({ text, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 + index * 0.1 }}
      className="flex items-start gap-4 rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] p-4"
    >
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-400/10 text-teal-600 dark:text-teal-300">
        <span className="text-xs font-semibold">{index + 1}</span>
      </div>
      <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">{text}</p>
    </motion.div>
  );
}

function SkillState({ label, state }) {
  const colors = {
    strong: "border-teal-500/30 bg-teal-500/10 text-teal-600 dark:text-teal-300",
    moderate: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    missing: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300",
  };

  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] p-3">
      <span className="text-sm font-medium text-slate-900 dark:text-white">{label}</span>
      <span className={`rounded-md border px-2 py-1 text-[10px] uppercase tracking-wider ${colors[state] || colors.missing}`}>
        {state}
      </span>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] px-4 py-3">
      <span className="text-sm text-slate-600 dark:text-slate-400">{label}</span>
      <span className="text-sm font-medium text-slate-900 dark:text-white">{value}</span>
    </div>
  );
}

function ActivityItem({ text }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] px-4 py-3">
      <div className="h-1.5 w-1.5 rounded-full bg-teal-400" />
      <span className="text-sm text-slate-600 dark:text-slate-400">{text}</span>
    </div>
  );
}

function ComparisonRow({ label, value, active }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className={active ? "font-medium text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400"}>
          {label}
        </span>
        <span className={active ? "text-teal-600 dark:text-teal-300" : "text-slate-500"}>
          {value}%
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full ${
            active
              ? "bg-gradient-to-r from-teal-400 to-cyan-400"
              : "bg-slate-300 dark:bg-white/20"
          }`}
        />
      </div>
    </div>
  );
}

function Action({ label, icon: Icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] p-4 transition-all hover:border-slate-300 dark:hover:border-white/[0.12] hover:bg-white dark:hover:bg-white/[0.06]"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-400 transition-colors group-hover:bg-teal-400/10 group-hover:text-teal-600 dark:hover:text-teal-300">
        <Icon size={18} />
      </div>
      <span className="text-xs font-medium text-slate-700 dark:text-white">{label}</span>
    </button>
  );
}

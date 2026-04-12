import { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BarChart3,
  TrendingUp,
  ChevronDown,
  Activity,
  Sparkles,
  LayoutDashboard,
  Target,
  Download,
  Bot,
  X,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import { API_BASE } from "../config";
import { fetchAnalytics } from "../services/api";

const jobTitles = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "Data Analyst",
  "Product Manager",
  "UI/UX Designer",
  "DevOps Engineer",
  "Cybersecurity Analyst",
];

const levels = ["Junior", "Intermediate", "Senior", "Lead"];

function AnalyticsDashboard() {
  const navigate = useNavigate();
  const printRef = useRef(null);
  usePageTitle("Analytics");

  const [career, setCareer] = useState("Frontend Developer");
  const [level, setLevel] = useState("Intermediate");
  const [analyticsData, setAnalyticsData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [activeDrilldown, setActiveDrilldown] = useState(null);

  const [debouncedParams, setDebouncedParams] = useState({ career, level });

  // Debounce inputs to protect backend
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedParams({ career, level });
      setActiveDrilldown(null); // Reset drill-down on career swap
    }, 600);
    return () => clearTimeout(handler);
  }, [career, level]);

  // Fetch AI Data
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setFetching(true);
        if (loading) setLoading(true);
        setLoadError("");

        const data = await fetchAnalytics(debouncedParams);
        setAnalyticsData(data);
      } catch (error) {
        console.error("Analytics fetch error:", error);
        setLoadError(error.message || "Unable to load analytics data");
      } finally {
        setLoading(false);
        setFetching(false);
      }
    };

    loadAnalytics();
  }, [debouncedParams]);

  // PDF Generation Matrix
  const handleExportPDF = async () => {
    if (!printRef.current) return;
    try {
      setExporting(true);
      const element = printRef.current;
      const canvas = await html2canvas(element, {
        backgroundColor: "#020617",
        scale: 2, // Higher density for crisp PDF
      });
      const data = canvas.toDataURL("image/png");

      const pdf = new jsPDF("landscape", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(data, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`CareerCraft_Analytics_${career.replace(" ", "_")}.pdf`);
    } catch (err) {
      console.error("PDF Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const handleBarClick = (data) => {
    if (data && data.activePayload && data.activePayload.length) {
      const payloadData = data.activePayload[0].payload;
      if (payloadData.resources) {
        setActiveDrilldown(payloadData);
      }
    }
  };

  // Fallbacks
  const skillMatchData = useMemo(() => analyticsData?.skillMatch || [], [analyticsData]);
  const industryDemandData = useMemo(() => analyticsData?.industryDemand || [], [analyticsData]);
  const userProgressData = useMemo(() => analyticsData?.userProgress || [], [analyticsData]);
  const careerComparisonData = useMemo(() => analyticsData?.careerComparison || [], [analyticsData]);
  const synopsis = analyticsData?.synopsis || "Synthesizing market intelligence...";

  if (loading) {
    return (
      <PageShell>
        <div className="mx-auto max-w-[1600px] animate-pulse">
          <div className="mb-8">
            <div className="h-8 w-32 rounded-full bg-white dark:bg-white/[0.04]" />
            <div className="mt-4 h-10 w-96 rounded-2xl bg-white dark:bg-white/[0.04]" />
          </div>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4 xl:gap-8">
            <div className="h-64 rounded-3xl bg-slate-50 dark:bg-white/[0.03] lg:col-span-1" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-[340px] rounded-3xl bg-slate-50 dark:bg-white/[0.02]" />
              ))}
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="relative mx-auto max-w-[1600px]">
        {/* Header Section */}
        <header className="mb-8 flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 transition-colors hover:text-slate-900 dark:text-white"
            >
              <ArrowLeft size={16} />
              Back to Hub
            </button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/20">
                <BarChart3 size={20} />
              </div>
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl lg:text-5xl">
                Analytics Control Center
              </h1>
            </div>
            <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
              Correlate deep market data with your current trajectory using the AI-assisted visualization engine.
            </p>
          </div>

          <div className="flex flex-col items-end gap-3">
             <button
                onClick={handleExportPDF}
                disabled={exporting}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-5 py-2.5 text-sm font-bold text-white dark:text-slate-900 shadow-lg transition hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-50"
              >
                {exporting ? <Activity className="animate-spin" size={16} /> : <Download size={16} />}
                {exporting ? "Generating PDF..." : "Export Report"}
             </button>
            {loadError && (
              <div className="flex items-center gap-2 rounded-xl bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-700 dark:text-amber-200 ring-1 ring-amber-500/20">
                <Activity size={16} className="shrink-0" />
                <span>Degraded state. Showing fallback projection.</span>
              </div>
            )}
          </div>
        </header>

        {/* Dense Dashboard SaaS Grid Wrapper (Captured by PDF) */}
        <div ref={printRef} className="rounded-3xl bg-slate-50 dark:bg-[#020617] p-2 md:p-4">

          {/* AI Executive Synopsis Banner */}
          <AnimatePresence mode="wait">
             <motion.div
               key={debouncedParams.career + debouncedParams.level}
               initial={{ opacity: 0, scale: 0.98, y: -10 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.98, y: -10 }}
               className="mb-8 flex items-start gap-4 rounded-2xl border border-teal-500/20 bg-teal-500/10 p-5 md:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md"
             >
                <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-600 dark:text-teal-300 ring-1 ring-teal-500/30">
                  <Bot size={20} />
                </div>
                <div>
                  <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-teal-400">
                    <Sparkles size={12} /> AI Executive Synopsis
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-teal-900 dark:text-teal-50 whitespace-pre-line sm:text-base">
                    {synopsis}
                  </p>
                </div>
             </motion.div>
          </AnimatePresence>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4 xl:gap-8">
            
            {/* LEFT: Target Configuration Sidebar */}
            <aside className="flex flex-col gap-6 lg:sticky lg:top-8 lg:col-span-1">
              <BentoCard>
                <div className="mb-4 flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
                  <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-700 dark:text-slate-200">
                    <LayoutDashboard size={14} className="text-slate-600 dark:text-slate-400" /> Output Targets
                  </h3>
                  {fetching && (
                    <span className="flex animate-pulse items-center gap-1 text-[10px] font-bold uppercase text-teal-400">
                      <Sparkles size={10} /> Syncing
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-5">
                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-400">
                      Target Role
                    </label>
                    <SelectWrap>
                      <select
                        value={career}
                        onChange={(e) => setCareer(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#0a101d] px-4 py-3 text-sm font-medium text-slate-900 dark:text-white shadow-inner outline-none focus:border-teal-500 dark:focus:border-white/20"
                      >
                        {jobTitles.map((item) => (
                          <option key={item} value={item} className="bg-slate-900">{item}</option>
                        ))}
                      </select>
                    </SelectWrap>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-400">
                      Experience Index
                    </label>
                    <SelectWrap>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-[#0a101d] px-4 py-3 text-sm font-medium text-slate-900 dark:text-white shadow-inner outline-none focus:border-teal-500 dark:focus:border-white/20"
                      >
                        {levels.map((item) => (
                          <option key={item} value={item} className="bg-slate-900">{item}</option>
                        ))}
                      </select>
                    </SelectWrap>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] p-4 ring-1 ring-slate-100 dark:ring-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-widest text-slate-600 dark:text-slate-400 font-bold">Resume ATS Score</span>
                    <span className="text-sm font-bold text-amber-400">{analyticsData?.userResumeScore || 0}/100</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-amber-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${analyticsData?.userResumeScore || 0}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                </div>
              </BentoCard>
            </aside>

            {/* MAIN STAGE: Grid of interactive charts */}
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-3 xl:gap-8">
              
              {/* Chart 1: Market Demand vs ATS Sync Area Line */}
              <ChartCard title="Global Industry Demand vs Profile" subtitle="Market momentum relative to ATS sync" icon={TrendingUp} delay={0.1}>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={industryDemandData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    
                    {/* Market Demand curve */}
                    <Area
                      type="monotone"
                      name="Market Demand"
                      dataKey="demand"
                      stroke="#06b6d4"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorDemand)"
                      animationDuration={1500}
                    />
                    
                    {/* User ATS Line overlay */}
                    <Line 
                      type="monotone" 
                      name="Your Profile ATS Sync"
                      dataKey="userScore" 
                      stroke="#fbbf24" 
                      strokeWidth={3}
                      strokeDasharray="6 6"
                      dot={{ fill: "#fbbf24", r: 4 }}
                      activeDot={{ r: 6, stroke: "#fff", strokeWidth: 2 }}
                      animationDuration={2000}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Chart 2: Skill Match Bar (Interactive Drill down) */}
              <ChartCard 
                 title="Skill Blueprint Alignment" 
                 subtitle="Click bar categories to drill down" 
                 icon={BarChart3} 
                 delay={0.2}
              >
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={skillMatchData} onClick={handleBarClick} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSkill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2dd4bf" stopOpacity={1} />
                        <stop offset="95%" stopColor="#0f766e" stopOpacity={1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} />
                    <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff05' }} />
                    <Bar 
                      dataKey="value" 
                      name="Match Score"
                      fill="url(#colorSkill)" 
                      radius={[6, 6, 0, 0]} 
                      animationDuration={1500} 
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Chart 3: Progress Trajectories */}
              <ChartCard title="Your Roadmap Velocity" subtitle="Comparative output pacing" icon={Activity} delay={0.3}>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={userProgressData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Line
                      type="natural"
                      name="Velocity"
                      dataKey="progress"
                      stroke="#818cf8"
                      strokeWidth={4}
                      dot={{ fill: "#818cf8", strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: "#ffffff", strokeWidth: 2 }}
                      animationDuration={1500}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Chart 4: Career Radar Matrix */}
              <ChartCard title="Role Compatibility Matrix" subtitle="Adjacent industry intersections" icon={Target} delay={0.4}>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={careerComparisonData}>
                    <PolarGrid stroke="#ffffff1a" />
                    <PolarAngleAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 600 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Compatibility Vector"
                      dataKey="score"
                      stroke="#f43f5e"
                      strokeWidth={2}
                      fill="#f43f5e"
                      fillOpacity={0.2}
                      animationDuration={1500}
                    />
                    <RechartsTooltip content={<CustomTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </ChartCard>

            </section>
          </div>
        </div>
      </div>

      {/* Drill Down Overlay Modal / Panel */}
      <AnimatePresence>
        {activeDrilldown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 p-4 backdrop-blur-sm sm:p-6"
            onClick={() => setActiveDrilldown(null)}
          >
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative flex h-full w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0f172a] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] px-6 py-5">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Execution Node</h4>
                  <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{activeDrilldown.name}</h2>
                </div>
                <button 
                  onClick={() => setActiveDrilldown(null)}
                  className="rounded-full bg-white shadow-sm dark:shadow-none dark:bg-white/5 p-2 text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="mb-6 rounded-2xl bg-teal-500/10 p-5 ring-1 ring-teal-500/20">
                  <span className="text-4xl font-bold text-teal-400">{activeDrilldown.value}%</span>
                  <p className="mt-2 text-sm text-teal-800 dark:text-teal-100/70">
                    Your current match score algorithm for {activeDrilldown.name} protocols. Focus on these curated resources to bridge the gap.
                  </p>
                </div>

                <h3 className="mb-4 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                  <BookOpen size={14} className="inline mr-2" /> Immediate Action Items
                </h3>

                <div className="space-y-3">
                  {activeDrilldown.resources && activeDrilldown.resources.map((res, i) => (
                    <a
                      key={i}
                      href={res.url !== "#" ? res.url : undefined}
                      target="_blank"
                      rel="noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-4 transition-all hover:border-teal-500/50 hover:bg-teal-500/5"
                    >
                      <span className="text-sm font-semibold text-slate-600 dark:text-slate-400 group-hover:text-teal-600 dark:hover:text-teal-300">
                        {res.title}
                      </span>
                      <ExternalLink size={14} className="text-slate-600 transition group-hover:text-teal-400" />
                    </a>
                  ))}
                  {(!activeDrilldown.resources || activeDrilldown.resources.length === 0) && (
                    <p className="text-sm text-slate-500">No core resources injected yet. Keep generating.</p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
      className="rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a101d]/60 p-6 shadow-lg dark:shadow-xl backdrop-blur-md md:p-7"
    >
      {children}
    </motion.div>
  );
}

function ChartCard({ title, subtitle, icon: Icon, delay = 0, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className="flex flex-col justify-between rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a101d]/60 p-6 shadow-lg dark:shadow-xl backdrop-blur-md"
    >
      <div className="mb-6 flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-slate-600 dark:text-slate-400 ring-1 ring-slate-200 dark:ring-white/10">
          <Icon size={18} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white tracking-tight">{title}</h3>
          <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-slate-500">{subtitle}</p>
        </div>
      </div>
      <div className="flex-1 w-full">
        {children}
      </div>
    </motion.div>
  );
}

function SelectWrap({ children }) {
  return (
    <div className="relative w-full">
      {children}
      <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" />
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0f172a]/95 px-4 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center gap-2 mb-1">
            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.stroke || entry.fill || "#06b6d4" }} />
            <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span className="capitalize text-slate-600 dark:text-slate-400 font-medium text-[11px] uppercase tracking-wider">{entry.name}:</span>
              {entry.value}
            </p>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default AnalyticsDashboard;

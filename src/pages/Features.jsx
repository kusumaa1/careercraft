import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Brain,
  BarChart3,
  Target,
  FileText,
  Sparkles,
  Bot,
  Gauge,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

function Features() {
  const navigate = useNavigate();

  const features = [
    {
      icon: Brain,
      title: "AI Career Recommendation",
      desc: "Personalized direction based on interests, profile signals, and career goals.",
      path: "/dashboard",
      action: "View Dashboard",
    },
    {
      icon: Gauge,
      title: "Skill Gap Analyzer",
      desc: "Compare your existing skills with required career skills and identify what is missing.",
      path: "/skill-gap",
      action: "Open Skill Gap",
    },
    {
      icon: Target,
      title: "Personalized Roadmap",
      desc: "Follow a structured plan to move step by step toward your target role.",
      path: "/roadmap",
      action: "Open Roadmap",
    },
    {
      icon: FileText,
      title: "Resume Analyzer",
      desc: "Improve clarity, positioning, and relevance in your resume.",
      path: "/resume-analyzer",
      action: "Open Resume Analyzer",
    },
    {
      icon: Sparkles,
      title: "Career Quiz",
      desc: "Assess your current level and get a quick skill snapshot.",
      path: "/quiz",
      action: "Take Quiz",
    },
    {
      icon: Bot,
      title: "AI Assistant",
      desc: "Ask questions, get guidance, and stay focused on the right next move.",
      path: "/assistant",
      action: "Open Assistant",
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      desc: "Track skill match, career comparisons, demand trends, and learning progress visually.",
      path: "/analytics",
      action: "Open Analytics",
    },
  ];

  const highlights = [
    {
      title: "Skill Gap Analyzer",
      desc: "See missing skills, strength percentage, and improvement suggestions based on your target career.",
      cta: "Open Skill Gap Analyzer",
      path: "/skill-gap",
    },
    {
      title: "Analytics Dashboard",
      desc: "Explore charts for skill match, industry demand, progress tracking, and career comparisons.",
      cta: "Open Analytics Dashboard",
      path: "/analytics",
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white md:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%),linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          <button
            onClick={() => navigate(-1)}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:bg-white/[0.08] hover:text-slate-900 dark:text-white"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-teal-600 dark:text-teal-300 backdrop-blur-xl">
            <Sparkles size={14} />
            Platform Features
          </div>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">
            Everything inside your dashboard,
            <span className="block text-slate-600 dark:text-slate-400">organized clearly.</span>
          </h1>

          <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-lg">
            Explore the core modules that power your career workflow, from skill
            analysis and roadmap planning to resume improvement and progress tracking.
          </p>
        </motion.div>

        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          {highlights.map((item) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-[30px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-6 backdrop-blur-2xl"
            >
              <h2 className="text-2xl font-semibold tracking-tight">{item.title}</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400">{item.desc}</p>
              <button
                onClick={() => navigate(item.path)}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-teal-500 dark:bg-white px-6 py-3 text-sm font-medium text-white dark:text-black transition hover:bg-teal-600 dark:hover:bg-slate-100"
              >
                {item.cta}
                <ArrowRight size={16} />
              </button>
            </motion.div>
          ))}
        </section>

        <section className="mt-16 md:mt-20">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Built for guidance and analysis.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
              Each feature supports a practical part of the career growth journey
              without adding unnecessary complexity.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {features.slice(0, 6).map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.05 }}
                  className="flex min-h-[280px] flex-col rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-8 backdrop-blur-2xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="mt-6 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-4 flex-1 text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
                    {feature.desc}
                  </p>

                  <button
                    onClick={() => navigate(feature.path)}
                    className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-teal-500 dark:bg-white px-5 py-3 text-sm font-medium text-white dark:text-black transition hover:bg-teal-600 dark:hover:bg-slate-100"
                  >
                    {feature.action}
                    <ArrowRight size={16} />
                  </button>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 flex justify-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="w-full md:w-[calc(50%-0.75rem)] xl:w-[calc(33.333%-1rem)]"
            >
              <FeatureCard feature={features[6]} navigate={navigate} />
            </motion.div>
          </div>
        </section>
      </div>
    </div>
  );
}

function FeatureCard({ feature, navigate }) {
  const Icon = feature.icon;

  return (
    <div className="flex min-h-[280px] flex-col rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-8 backdrop-blur-2xl">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
        <Icon className="h-6 w-6" />
      </div>

      <h3 className="mt-6 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
        {feature.title}
      </h3>

      <p className="mt-4 flex-1 text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
        {feature.desc}
      </p>

      <button
        onClick={() => navigate(feature.path)}
        className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-teal-500 dark:bg-white px-5 py-3 text-sm font-medium text-white dark:text-black transition hover:bg-teal-600 dark:hover:bg-slate-100"
      >
        {feature.action}
        <ArrowRight size={16} />
      </button>
    </div>
  );
}

export default Features;

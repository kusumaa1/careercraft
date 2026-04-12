import { Brain, Compass, GraduationCap, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  usePageTitle("Home");

  const handleNavigation = () => {
    const isAuthenticated = user || localStorage.getItem("userToken");
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/auth");
    }
  };

  const features = [
    {
      icon: Brain,
      title: "Intelligent Guidance",
      desc: "Get thoughtful AI-powered direction based on your goals, strengths, and growth potential.",
    },
    {
      icon: Compass,
      title: "Clear Direction",
      desc: "Follow a structured path with focused recommendations and a simpler way to move forward.",
    },
    {
      icon: GraduationCap,
      title: "Skill Growth",
      desc: "Build practical skills with curated support designed around the career you want.",
    },
  ];

  const workflow = [
    {
      step: "01",
      title: "Discover",
      desc: "Explore career directions that align with your interests, strengths, and long-term goals.",
    },
    {
      step: "02",
      title: "Evaluate",
      desc: "Understand your current level through guided assessments and personalized insights.",
    },
    {
      step: "03",
      title: "Grow",
      desc: "Follow focused next steps to build confidence, skills, and career readiness.",
    },
  ];

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.10),transparent_35%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40" />

      <section className="relative z-10 px-6 pb-20 pt-24 md:px-10 md:pt-32">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-4xl text-center"
          >
            <p className="text-sm font-medium uppercase tracking-[0.28em] text-teal-500 dark:text-teal-300">
              CareerCraft
            </p>

            <h1 className="mt-6 text-5xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-7xl md:leading-[1.05]">
              Build a career
              <span className="block text-slate-500 dark:text-slate-400">with clarity.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-400 md:text-lg">
              Discover the right direction, grow with intention, and take the next
              step with personalized AI guidance designed to feel simple and focused.
            </p>

            <div className="relative mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-28 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-400/20 blur-3xl" />

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNavigation}
                className="relative inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-medium text-black transition hover:bg-slate-100"
              >
                Get Started
                <ArrowRight size={16} />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate("/features")}
                className="relative rounded-full border border-white/15 bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-8 py-4 text-sm font-medium text-slate-900 dark:text-white backdrop-blur-xl transition hover:bg-slate-100 dark:hover:bg-white/10"
              >
                Explore Features
              </motion.button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mx-auto mt-16 max-w-5xl rounded-[32px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-4 shadow-md dark:shadow-[0_0_60px_rgba(0,0,0,0.18)] backdrop-blur-2xl md:mt-24 md:p-6"
          >
            <div className="rounded-[28px] border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#020617] p-6 md:p-8">
              <div className="text-center">
                <p className="text-xs uppercase tracking-[0.28em] text-teal-600 dark:text-teal-300">
                  How It Works
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-3xl">
                  A simpler way to move forward
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
                  CareerCraft helps you discover the right path, understand your
                  current level, and take focused next steps without the noise.
                </p>
              </div>

              <div className="mt-10 grid gap-4 md:grid-cols-3">
                {workflow.map((item) => (
                  <WorkflowCard
                    key={item.step}
                    step={item.step}
                    title={item.title}
                    desc={item.desc}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="relative z-10 px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-5xl">
              Designed to feel simple.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
              Everything is intentionally reduced to what matters most: direction,
              progress, and confidence.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-8 shadow-sm dark:shadow-none backdrop-blur-2xl transition-colors duration-200"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-500 dark:text-teal-300 shadow-sm dark:shadow-none">
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="mt-6 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
                    {feature.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

function WorkflowCard({ step, title, desc }) {
  return (
    <div className="rounded-[24px] border border-slate-200 dark:border-white/20 bg-white dark:bg-white/[0.06] shadow-sm dark:shadow-none p-6 text-left">
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
        {step}
      </p>
      <h3 className="mt-4 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
        {desc}
      </p>
    </div>
  );
}

export default Home;

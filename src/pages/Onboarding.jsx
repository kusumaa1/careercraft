import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ParticlesBackground from "../components/ParticlesBackground";
import {
  Sparkles,
  Target,
  TrendingUp,
  Code2,
  Briefcase,
  ArrowRight,
  ArrowLeft,
  Check,
  Plus,
} from "lucide-react";
import usePageTitle from "../hooks/usePageTitle";
import { useUserData } from "../context/UserDataContext";

import { API_BASE } from "../config";
import { fetchOnboarding, saveOnboarding } from "../services/api";

function Onboarding() {
  const navigate = useNavigate();
  const { updateProfile } = useUserData();
  usePageTitle("Onboarding");

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [experience, setExperience] = useState("");
  const [goals, setGoals] = useState([]);
  const [skills, setSkills] = useState([]);
  const [industry, setIndustry] = useState("");
  const [inputSkill, setInputSkill] = useState("");
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const handleResize = () => {
      setIsKeyboardOpen(window.innerHeight < 500);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const loadOnboarding = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const data = await fetchOnboarding();

        setName(data.name || "");
        setExperience(data.experience || "");
        setGoals(data.goals || []);
        setSkills(data.skills || []);
        setIndustry(data.industry || "");
      } catch (error) {
        console.error("Onboarding load error:", error);
        setLoadError(error.message || "Unable to load onboarding data");
      } finally {
        setLoading(false);
      }
    };

    loadOnboarding();
  }, []);

  const goalOptions = [
    { title: "Career Transition", icon: TrendingUp },
    { title: "Get Promoted", icon: Target },
    { title: "Learn New Skills", icon: Code2 },
    { title: "Find a Job", icon: Briefcase },
  ];

  const skillOptions = [
    "Software Dev",
    "Data Science",
    "Cybersecurity",
    "Cloud Computing",
    "AI/ML",
    "Financial Analysis",
    "Accounting",
    "Project Management",
    "Agile",
    "Risk Management",
    "Clinical Research",
    "Nursing",
    "Diagnostics",
    "Bioinformatics",
    "Medical Coding",
    "Digital Marketing",
    "Public Relations",
    "Content Strategy",
    "SEO/SEM",
    "Copywriting",
    "UI/UX Design",
    "Motion Graphics",
    "Interior Design",
    "Architecture",
    "Photography",
    "Mechanical Eng",
    "AutoCAD",
    "Renewable Energy",
    "Robotics",
    "Supply Chain",
    "Talent Acquisition",
    "Corporate Law",
    "Contract Negotiation",
    "Compliance",
    "Curriculum Design",
    "Counseling",
    "Language Instruction",
    "Non-Profit Mgmt",
  ];

  const industries = [
    "Technology",
    "Finance",
    "Healthcare",
    "Manufacturing",
    "Energy",
    "Entertainment",
    "Real Estate",
    "Legal",
    "Education",
    "Retail & E-commerce",
    "Logistics & Supply Chain",
    "Sustainability & Environment",
    "Automotive",
    "Aerospace",
    "Agriculture",
    "Hospitality & Tourism",
    "Media & Journalism",
    "Telecommunications",
    "Non-Profit & NGO",
    "Government & Public Sector",
  ];

  const stepMeta = {
    1: {
      eyebrow: "Step 01",
      title: "Tell us about you",
      description:
        "A few details help us personalize your experience from the start.",
    },
    2: {
      eyebrow: "Step 02",
      title: "Choose your goals",
      description: "Select the outcomes you want to focus on right now.",
    },
    3: {
      eyebrow: "Step 03",
      title: "Add your skills",
      description: "Pick the areas you already know or want to build on.",
    },
    4: {
      eyebrow: "Step 04",
      title: "Pick an industry",
      description:
        "Choose the space where you want your guidance to be most relevant.",
    },
  };

  const toggleGoal = (goal) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((item) => item !== goal) : [...prev, goal]
    );
  };

  const toggleSkill = (skill) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((item) => item !== skill) : [...prev, skill]
    );
  };

  const addSkill = (e) => {
    if ((e.key === "Enter" || e.type === "click") && inputSkill.trim()) {
      if (e.preventDefault) e.preventDefault();

      const value = inputSkill.trim();
      if (!skills.includes(value)) {
        setSkills((prev) => [...prev, value]);
      }
      setInputSkill("");
    }
  };

  const nextStep = () => step < 4 && setStep(step + 1);
  const prevStep = () => step > 1 && setStep(step - 1);

  const completeOnboarding = async () => {
    try {
      setSaving(true);
      setSaveError("");

      const payload = {
        name,
        experience,
        goals,
        skills,
        industry,
      };

      const data = await saveOnboarding(payload);

      localStorage.setItem("OnboardingComplete", "true");
      // Push onboarding data into shared context so all pages receive it
      updateProfile({ name, level: experience, skills, goals, industry });
      navigate("/dashboard");
    } catch (error) {
      console.error("Onboarding save error:", error);
      setSaveError(error.message || "Unable to save onboarding");
    } finally {
      setSaving(false);
    }
  };

  const isStepValid = () => {
    if (step === 1) return name.trim() !== "" && experience !== "";
    if (step === 2) return goals.length > 0;
    if (step === 3) return skills.length > 0;
    if (step === 4) return industry !== "";
    return false;
  };

  if (loading) {
    return (
      <div className="relative flex min-h-[100dvh] items-center justify-center overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-4 py-8 text-slate-900 dark:text-white transition-colors duration-200">
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Loading onboarding...</h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Preparing your personalized setup.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-4 py-8 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-slate-900 dark:text-white transition-colors duration-200">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%),linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />

      <ParticlesBackground />

      <div className="relative z-10 w-full max-w-3xl">
        <AnimatePresence>
          {!isKeyboardOpen && (
            <motion.div
              initial={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8"
            >
              <div className="mb-3 flex items-center justify-between text-sm">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-teal-600 dark:text-teal-300">
                    {stepMeta[step].eyebrow}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">{stepMeta[step].title}</p>
                </div>
                <span className="text-sm text-slate-500">{step} / 4</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${step * 25}%` }}
                  transition={{ duration: 0.45 }}
                  className="h-full rounded-full bg-[linear-gradient(90deg,#5eead4,#67e8f9)]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          key={step}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden rounded-[32px] border border-slate-200 dark:border-white/10 bg-white dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(15,23,42,0.84))] p-6 shadow-lg dark:shadow-[0_0_60px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition-colors duration-200 md:p-8"
        >
          <div className="pointer-events-none absolute left-1/2 top-0 h-28 w-64 -translate-x-1/2 rounded-full bg-teal-400/10 blur-3xl" />

          <div className="relative z-10">
            <div className="mb-8 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                <Sparkles size={20} />
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-teal-500 dark:text-teal-300">
                  {stepMeta[step].eyebrow}
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-3xl">
                  {stepMeta[step].title}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {stepMeta[step].description}
                </p>
              </div>
            </div>

            {loadError && (
              <div className="mb-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                {loadError}. Continuing with empty defaults.
              </div>
            )}

            {saveError && (
              <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {saveError}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-400">
                    Full Name
                  </label>
                  <input
                    placeholder="Enter your name"
                    value={name}
                    autoComplete="name"
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-5 py-4 text-slate-900 dark:text-white outline-none transition focus:border-teal-500 dark:focus:border-teal-300 placeholder:text-slate-400"
                  />
                </div>

                <div className="grid gap-3">
                  {["Beginner", "Intermediate", "Advanced"].map((level) => (
                    <button
                      key={level}
                      onClick={() => setExperience(level)}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-left transition ${
                        experience === level
                          ? "border-teal-500 dark:border-teal-300 bg-teal-50 dark:bg-white/[0.06]"
                          : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                      }`}
                    >
                      <div>
                        <p
                          className={`font-medium ${
                            experience === level ? "text-teal-700 dark:text-white" : "text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {level}
                        </p>
                        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">
                          {level === "Beginner"
                            ? "0-2 Years"
                            : level === "Intermediate"
                            ? "2-5 Years"
                            : "5+ Years"}
                        </p>
                      </div>

                      {experience === level && (
                        <Check className="text-teal-600 dark:text-teal-300" size={18} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4 md:grid-cols-2">
                {goalOptions.map(({ title, icon: Icon }) => (
                  <button
                    key={title}
                    onClick={() => toggleGoal(title)}
                    className={`rounded-[24px] border p-5 text-left transition ${
                      goals.includes(title)
                        ? "border-teal-500 dark:border-teal-300 bg-teal-50 dark:bg-white/[0.06]"
                        : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-white/5 text-teal-500 dark:text-teal-300 shadow-sm dark:shadow-none">
                      <Icon size={22} />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                      {title}
                    </h3>
                    {goals.includes(title) && (
                      <p className="mt-2 text-sm text-teal-600 dark:text-teal-300">Selected</p>
                    )}
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Choose from common skill areas or add your own.
                  </p>
                  <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    {skills.length} selected
                  </span>
                </div>

                <div className="max-h-[250px] overflow-y-auto rounded-[24px] border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-4">
                  <div className="flex flex-wrap gap-2">
                    {skillOptions.map((skill) => (
                      <button
                        key={skill}
                        onClick={() => toggleSkill(skill)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                          skills.includes(skill)
                            ? "border-teal-500 bg-teal-500 text-white"
                            : "border-slate-300 dark:border-white/10 bg-white dark:bg-white/[0.03] text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                        }`}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-3">
                  <input
                    placeholder="Add custom skill"
                    value={inputSkill}
                    onChange={(e) => setInputSkill(e.target.value)}
                    onKeyDown={addSkill}
                    className="w-full bg-transparent text-slate-900 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                  <button
                    onClick={addSkill}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 dark:bg-white text-white dark:text-black transition hover:bg-teal-600 dark:hover:bg-slate-100"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {industries.map((item) => (
                  <button
                    key={item}
                    onClick={() => setIndustry(item)}
                    className={`rounded-2xl border px-4 py-4 text-sm font-medium transition ${
                      industry === item
                        ? "border-teal-500 dark:border-teal-300 bg-teal-500 dark:bg-white text-white dark:text-black"
                        : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-10 flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-6">
              {step > 1 ? (
                <button
                  onClick={prevStep}
                  className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 transition hover:text-slate-900 dark:hover:text-white"
                >
                  <ArrowLeft size={16} />
                  Back
                </button>
              ) : (
                <div />
              )}

              <button
                onClick={step === 4 ? completeOnboarding : nextStep}
                disabled={!isStepValid() || saving}
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition ${
                  isStepValid() && !saving
                    ? "bg-teal-500 dark:bg-white text-white dark:text-black hover:bg-teal-600 dark:hover:bg-slate-100"
                    : "cursor-not-allowed bg-slate-200 dark:bg-white/10 text-slate-400 dark:text-slate-500"
                }`}
              >
                {step === 4 ? (saving ? "Saving..." : "Complete") : "Continue"}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Onboarding;

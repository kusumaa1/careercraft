import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Briefcase,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserData } from "../context/UserDataContext";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";

const DOMAIN_OPTIONS = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Mobile App Developer",
  "DevOps Engineer",
  "Cloud Architect",
  "Data Analyst",
  "Data Scientist",
  "Machine Learning Engineer",
  "Cybersecurity Analyst",
  "UI/UX Designer",
  "Product Manager",
  "Project Manager",
  "Digital Marketing Specialist",
  "SEO Strategist",
  "Human Resources Manager",
  "Business Analyst",
  "Financial Analyst",
  "Accountant",
  "Content Writer",
  "Technical Writer",
  "Graphic Designer",
  "Sales Representative",
  "Customer Success Manager",
  "Healthcare Administrator",
  "Mechanical Engineer",
  "Civil Engineer",
  "Operations Manager",
  "Supply Chain Analyst",
  "Legal Counsel",
  "Educator / Teacher",
  "Pharmacist",
];

function Quiz() {
  const navigate = useNavigate();
  const { setQuizData } = useUserData();
  usePageTitle("Career Quiz");

  const [step, setStep] = useState("domain");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [questions, setQuestions] = useState([]);
  const [quizMeta, setQuizMeta] = useState({
    title: "Career Quiz",
    subtitle: "Choose a career domain and generate a quiz.",
  });

  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [result, setResult] = useState(null);

  const currentQuestion = questions[currentIndex];

  const progress = useMemo(() => {
    if (!questions.length) return 0;
    return Math.round(((currentIndex + 1) / questions.length) * 100);
  }, [currentIndex, questions.length]);

  const allAnswered =
    questions.length > 0 &&
    questions.every((question) => selectedAnswers[question.id]);

  const handleGenerateQuiz = async () => {
    if (!selectedDomain) return;

    try {
      setLoadingQuestions(true);
      setLoadError("");
      setSubmitError("");
      setResult(null);
      setSelectedAnswers({});
      setCurrentIndex(0);

      const res = await fetch(`${API_BASE}/quiz/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          domain: selectedDomain,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to generate quiz");
      }

      const normalizedQuestions = (data.questions || []).map((question, qIndex) => ({
        ...question,
        id: question.id || `q${qIndex + 1}`,
        options: (question.options || []).map((option, oIndex) => ({
          id: option.id || `${question.id || `q${qIndex + 1}`}_opt_${oIndex + 1}`,
          label: option.label,
          level: option.level || option.value,
        })),
      }));

      setQuizMeta({
        title: data.title || `${selectedDomain} Quiz`,
        subtitle:
          data.subtitle ||
          `Answer the questions below to assess your readiness for ${selectedDomain}.`,
      });

      setQuestions(normalizedQuestions);
      setStep("quiz");
    } catch (error) {
      console.error("Quiz generation error:", error);
      setLoadError(error.message || "Unable to generate quiz");
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSelect = (option) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        optionId: option.id,
        level: option.level,
        label: option.label,
      },
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setSubmitError("");

      const answers = questions.map((question) => ({
        questionId: question.id,
        question: question.question,
        selectedAnswer: selectedAnswers[question.id]?.level,
        selectedOptionId: selectedAnswers[question.id]?.optionId,
        selectedLabel: selectedAnswers[question.id]?.label,
      }));

      const res = await fetch(`${API_BASE}/quiz/evaluate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          domain: selectedDomain,
          answers,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to evaluate quiz");
      }

      setResult(data.result);
      setQuizData?.(data.result);
    } catch (error) {
      console.error("Quiz evaluation error:", error);
      setSubmitError(error.message || "Unable to evaluate quiz");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white transition-colors duration-200 md:px-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%),linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent_30%)]" />
        <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />

        <div className="relative mx-auto max-w-4xl">
          <GlassCard>
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                <CheckCircle2 size={28} />
              </div>

              <p className="mt-6 text-xs font-medium uppercase tracking-[0.22em] text-teal-600 dark:text-teal-300">
                Quiz Result
              </p>

              <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                {selectedDomain}
              </h1>

              <p className="mt-4 text-xl font-medium text-slate-900 dark:text-white">{result.level}</p>
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Score: {result.score}/10</p>

              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
                {result.summary}
              </p>

              {result.strengths?.length > 0 && (
                <div className="mt-8 text-left">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Strengths</h3>
                  <div className="mt-4 space-y-3">
                    {result.strengths.map((item) => (
                      <ResultItem key={item} text={item} type="good" />
                    ))}
                  </div>
                </div>
              )}

              {result.improvements?.length > 0 && (
                <div className="mt-8 text-left">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Improvement Areas</h3>
                  <div className="mt-4 space-y-3">
                    {result.improvements.map((item) => (
                      <ResultItem key={item} text={item} type="warn" />
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() => {
                    setResult(null);
                    setSelectedAnswers({});
                    setCurrentIndex(0);
                    setStep("quiz");
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-6 py-3 text-sm font-medium text-slate-900 dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <RotateCcw size={16} />
                  Retake Quiz
                </button>

                <button
                  onClick={() => {
                    setResult(null);
                    setSelectedAnswers({});
                    setCurrentIndex(0);
                    setSelectedDomain("");
                    setStep("domain");
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-6 py-3 text-sm font-medium text-slate-900 dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <ArrowLeft size={16} />
                  Try Another Domain
                </button>

                <button
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-slate-100"
                >
                  Go to Dashboard
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white transition-colors duration-200 md:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%),linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />

      <div className="relative mx-auto max-w-5xl">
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
            <Brain size={14} />
            Quiz
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight md:text-5xl">
            {quizMeta.title}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
            {quizMeta.subtitle}
          </p>

          {(loadError || submitError) && (
            <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {loadError || submitError}
            </div>
          )}
        </motion.div>

        {step === "domain" && (
          <GlassCard>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                <Briefcase size={18} />
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">Select Your Career Domain</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Choose the role you want to pursue and we’ll generate a role-specific quiz.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {DOMAIN_OPTIONS.map((domain) => {
                const selected = selectedDomain === domain;

                return (
                  <button
                    key={domain}
                    onClick={() => setSelectedDomain(domain)}
                    className={`rounded-[24px] border px-5 py-4 text-left text-sm transition ${
                      selected
                        ? "border-teal-300 bg-teal-300 text-black"
                        : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:bg-white/[0.06]"
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleGenerateQuiz}
                disabled={!selectedDomain || loadingQuestions}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loadingQuestions ? "Generating..." : "Generate AI Quiz"}
                <Sparkles size={16} />
              </button>
            </div>
          </GlassCard>
        )}

        {step === "quiz" && questions.length > 0 && (
          <GlassCard>
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="font-medium text-slate-900 dark:text-white">{progress}%</span>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full bg-[linear-gradient(90deg,#5eead4,#67e8f9)]"
                />
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-teal-600 dark:text-teal-300">
                {selectedDomain}
              </p>
              <h2 className="text-2xl font-semibold tracking-tight">
                {currentQuestion.question}
              </h2>
            </div>

            <div className="space-y-4">
              {currentQuestion.options.map((option) => {
                const selected =
                  selectedAnswers[currentQuestion.id]?.optionId === option.id;

                return (
                  <button
                    key={option.id}
                    onClick={() => handleSelect(option)}
                    className={`w-full rounded-[24px] border px-5 py-4 text-left text-sm transition ${
                      selected
                        ? "border-teal-300 bg-teal-300 text-black"
                        : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:bg-white/[0.06]"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-5 py-3 text-sm text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft size={16} />
                Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={handleNext}
                  disabled={!selectedAnswers[currentQuestion.id]}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!allAnswered || submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitting ? "Evaluating..." : "Finish Quiz"}
                  <Sparkles size={16} />
                </button>
              )}
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}

function GlassCard({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="rounded-[28px] border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] p-6 shadow-sm dark:shadow-none backdrop-blur-2xl transition-colors duration-200"
    >
      {children}
    </motion.div>
  );
}

function ResultItem({ text, type }) {
  const isGood = type === "good";

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4">
      <div className={`mt-0.5 ${isGood ? "text-teal-600 dark:text-teal-300" : "text-amber-300"}`}>
        {isGood ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
      </div>
      <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">{text}</p>
    </div>
  );
}

export default Quiz;

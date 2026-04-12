import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  ArrowLeft,
  Upload,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Target,
  File,
  X,
  Keyboard,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserData } from "../context/UserDataContext";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";

function ResumeAnalyzer() {
  const navigate = useNavigate();
  const { quizData } = useUserData();
  usePageTitle("Resume Analyzer");

  const [inputMode, setInputMode] = useState("file"); // "file" or "text"
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [resumeText, setResumeText] = useState("");
  const [analyzed, setAnalyzed] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [analysis, setAnalysis] = useState({
    score: 0,
    level: "",
    matchedSkills: [],
    missingSkills: [],
    keywordSuggestions: [],
    improvements: [],
    summary: "",
  });

  const [targetCareer, setTargetCareer] = useState(quizData?.career || "Frontend Developer");
  const [targetLevel, setTargetLevel] = useState(quizData?.level || "Intermediate");

  // --- Drag & Drop Handlers ---
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (file) => {
    if (file.type !== "application/pdf") {
      setAnalysisError("Please upload a valid PDF file.");
      setSelectedFile(null);
      return;
    }
    setAnalysisError("");
    setSelectedFile(file);
    setAnalyzed(false); // reset previous analysis
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setAnalyzed(false);
  };

  const handleAnalyze = async () => {
    if (inputMode === "file" && !selectedFile) return;
    if (inputMode === "text" && !resumeText.trim()) return;

    try {
      setAnalyzing(true);
      setAnalysisError("");

      const formData = new FormData();
      formData.append("career", targetCareer);
      formData.append("level", targetLevel);

      if (inputMode === "file") {
        formData.append("pdf", selectedFile);
      } else {
        formData.append("resumeText", resumeText);
      }

      const res = await fetch(`${API_BASE}/resume-analyzer`, {
        method: "POST",
        // Do not set Content-Type header when using FormData; the browser sets it with the boundary automatically
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to analyze resume");
      }

      setAnalysis({
        score: Math.round(data.score) ?? 0,
        level: data.level || "",
        matchedSkills: data.matchedSkills || [],
        missingSkills: data.missingSkills || [],
        keywordSuggestions: data.keywordSuggestions || [],
        improvements: data.improvements || [],
        summary: data.summary || "",
      });

      setAnalyzed(true);
    } catch (error) {
      console.error("Resume analysis error:", error);
      setAnalysisError(error.message || "Unable to analyze resume right now.");
      setAnalyzed(false);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white transition-colors duration-200 md:px-10">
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
          <button
            onClick={() => navigate(-1)}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-sm text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:bg-white/[0.08] hover:text-slate-900 dark:text-white"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <br />
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-teal-600 dark:text-teal-300 backdrop-blur-xl">
            <FileText size={14} />
            Resume Analyzer
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white md:text-5xl">
            AI-Powered ATS Check
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
            Upload your PDF resume or paste the text, and get instant feedback
            on how well you align with a {targetCareer} role at your {targetLevel} level.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <GlassCard>
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                    <Upload size={18} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">
                      Provide Resume
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      We'll extract the text and analyze it
                    </p>
                  </div>
                </div>

                {/* Input Toggle */}
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-white/10 bg-[#020617] p-1">
                  <button
                    onClick={() => setInputMode("file")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      inputMode === "file"
                        ? "bg-white/10 text-slate-900 dark:text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <File size={14} />
                    PDF
                  </button>
                  <button
                    onClick={() => setInputMode("text")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      inputMode === "text"
                        ? "bg-white/10 text-slate-900 dark:text-white"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <Keyboard size={14} />
                    Text
                  </button>
                </div>
              </div>

              {/* Input Area */}
              <AnimatePresence mode="wait">
                {inputMode === "file" ? (
                  <motion.div
                    key="file-upload"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className={`relative flex flex-col items-center justify-center rounded-[24px] border-2 border-dashed px-6 py-12 transition-colors ${
                      isDragging
                        ? "border-teal-400 bg-teal-400/[0.02]"
                        : "border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] hover:border-white/20 hover:bg-slate-50 dark:bg-white/[0.03]"
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <input
                      type="file"
                      accept="application/pdf"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {selectedFile ? (
                      <div className="flex w-full items-center justify-between rounded-xl border border-teal-500/20 bg-teal-500/10 px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-teal-700 dark:text-teal-200">
                              {selectedFile.name}
                            </span>
                            <span className="text-xs text-teal-700 dark:text-teal-200/60">
                              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={clearFile}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-700 dark:text-teal-200/70 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-teal-700 dark:text-teal-200"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div className="text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-slate-600 dark:text-slate-400">
                          <Upload size={24} />
                        </div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          Click to upload or drag and drop
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Only PDF documents supported
                        </p>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-6 rounded-lg bg-slate-100 dark:bg-white/[0.06] px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 transition hover:bg-white/[0.1] hover:text-slate-900 dark:text-white"
                        >
                          Select File
                        </button>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="text-upload"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                  >
                    <textarea
                      rows={12}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your resume summary, experience, skills, and projects here..."
                      className="w-full resize-none rounded-[24px] border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-5 py-4 text-sm leading-7 text-slate-900 dark:text-white outline-none transition focus:border-white/20 placeholder:text-slate-500"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {analysisError && (
                <div className="mt-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {analysisError}
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={handleAnalyze}
                  disabled={
                    analyzing ||
                    (inputMode === "file" ? !selectedFile : !resumeText.trim())
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 px-6 py-3 text-sm font-semibold text-[#020617] shadow-lg shadow-teal-400/20 transition hover:shadow-cyan-400/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                >
                  {analyzing ? "Simulating ATS..." : "Analyze Resume"}
                  <Sparkles size={16} />
                </button>
              </div>
            </GlassCard>

            {analyzed && (
              <GlassCard>
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                    <Target size={18} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">
                      Improvement Suggestions
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      The most useful areas to strengthen next
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {analysis.improvements.length > 0 ? (
                    analysis.improvements.map((item, i) => (
                      <IssueItem key={i} text={item} />
                    ))
                  ) : (
                    <InsightItem text="Your resume covers all standard expected areas. Keep metrics and outcomes clear." />
                  )}
                  {analysis.keywordSuggestions.length > 0 && (
                     <div className="pt-4 mt-2 border-t border-slate-200 dark:border-white/10">
                        <h4 className="text-sm font-semibold tracking-tight mb-3">Add Missing Keywords</h4>
                        {analysis.keywordSuggestions.map((item, i) => (
                          <IssueItem key={i} text={item} />
                        ))}
                     </div>
                  )}
                </div>
              </GlassCard>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <GlassCard>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    Review Context
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Scoring against these parameters
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <EditableInfoRow label="Target Career" value={targetCareer} onChange={setTargetCareer} />
                <EditableSelectRow 
                  label="Target Level" 
                  value={targetLevel} 
                  options={["Beginner", "Intermediate", "Advanced"]} 
                  onChange={setTargetLevel} 
                />
                <InfoRow label="Parser Core" value="Gemini AI ATS" />
              </div>
            </GlassCard>

            <GlassCard>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/10 to-cyan-400/10 text-teal-600 dark:text-teal-300">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    ATS Match Score
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Based on AI analysis</p>
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-5">
                <div className="flex items-end justify-between">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                    Current Score
                  </p>
                  {analyzed && (
                    <span
                      className={`text-xs font-semibold ${
                        analysis.score > 75
                          ? "text-teal-400"
                          : analysis.score > 55
                          ? "text-amber-400"
                          : "text-red-400"
                      }`}
                    >
                      {analysis.score > 75
                        ? "Good Match"
                        : analysis.score > 55
                        ? "Needs Work"
                        : "Low Match"}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-5xl font-semibold tracking-tight text-slate-900 dark:text-white drop-shadow-md">
                  {analyzing ? "--" : analyzed ? `${analysis.score}` : "--"}
                  <span className="text-2xl text-slate-500">%</span>
                </p>

                <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: analyzed ? `${analysis.score}%` : "0%" }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400"
                  />
                </div>
                {analyzed && analysis.summary && (
                  <div className="mt-5 p-4 rounded-xl bg-teal-500/10 border border-teal-500/20">
                     <p className="text-sm text-teal-100">{analysis.summary}</p>
                  </div>
                )}
              </div>
            </GlassCard>

            <GlassCard>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    Matched Skills
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    What stands out positively
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {analyzed && analysis.matchedSkills.length > 0 ? (
                  analysis.matchedSkills.map((item, i) => (
                    <InsightItem key={i} text={item} />
                  ))
                ) : (
                  <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">
                    Run analysis to see your strongest matched skills.
                  </p>
                )}
              </div>

              {analyzed && analysis.missingSkills.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold tracking-tight mb-3">Critical Missing Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.missingSkills.map((skill, i) => (
                      <span key={i} className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-semibold">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>
          </div>
        </div>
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

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-3">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <span className="text-sm font-medium text-slate-900 dark:text-teal-100">{value}</span>
    </div>
  );
}

function InsightItem({ text }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4">
      <div className="mt-0.5 shrink-0 text-teal-500 dark:text-teal-300">
        <CheckCircle2 size={16} />
      </div>
      <p className="text-sm leading-6 text-slate-700 dark:text-slate-400">{text}</p>
    </div>
  );
}

function IssueItem({ text }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4">
      <div className="mt-0.5 shrink-0 text-amber-500 dark:text-amber-300">
        <AlertCircle size={16} />
      </div>
      <p className="text-sm leading-6 text-slate-700 dark:text-slate-400">{text}</p>
    </div>
  );
}

function EditableInfoRow({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-3 focus-within:border-teal-400/50 focus-within:bg-white dark:focus-within:bg-white/[0.05] transition-colors">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-1/2 bg-transparent text-right text-sm font-medium text-slate-900 dark:text-teal-100 outline-none placeholder:text-slate-400"
      />
    </div>
  );
}

function EditableSelectRow({ label, value, options, onChange }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-3 focus-within:border-teal-400/50 focus-within:bg-white dark:focus-within:bg-white/[0.05] transition-colors">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-right text-sm font-medium text-slate-900 dark:text-teal-100 outline-none cursor-pointer appearance-none"
        style={{ direction: 'rtl' }}
      >
        {options.map((opt) => (
          <option key={opt} value={opt} className="text-left bg-white dark:bg-slate-900">
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

export default ResumeAnalyzer;

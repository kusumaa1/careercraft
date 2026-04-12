import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ArrowLeft,
  X,
  SearchX,
  Clock,
  Sparkles,
  TrendingUp,
  ChevronRight,
  Command,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { API_BASE } from "../config";

function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const TRENDING_ITEMS = [
  "React Architecture",
  "Python for Machine Learning",
  "System Design",
  "Advanced TypeScript",
];

const TABS = [
  { id: "all", label: "All" },
  { id: "careers", label: "Careers" },
  { id: "skills", label: "Skills" },
  { id: "roadmaps", label: "Roadmaps" },
  { id: "projects", label: "Projects" },
];

export default function SearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [results, setResults] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const debouncedQuery = useDebounce(query);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = "unset";
      setQuery("");
      setResults(null);
      setSelectedIndex(0);
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("recentSearches")) || [];
    setRecentSearches(stored);
  }, []);

  const saveRecentSearch = useCallback(
    (term) => {
      const normalized = term.trim();
      if (normalized.length < 2) return;
      const updated = [
        normalized,
        ...recentSearches.filter((item) => item !== normalized),
      ].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("recentSearches", JSON.stringify(updated));
    },
    [recentSearches]
  );

  // AI Semantic Search Fetch Hook
  useEffect(() => {
    const qs = debouncedQuery.trim();
    if (!qs) {
      setResults(null);
      setLoading(false);
      return;
    }

    const fetchSemanticSearch = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/search`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: qs }),
        });
        if (!res.ok) throw new Error("Search failed");
        
        const data = await res.json();
        setResults(data);
        setSelectedIndex(0);
        saveRecentSearch(qs);

        // Auto-execute if it's a direct action command
        if (data.action?.type === "route" && qs.startsWith(">")) {
          navigate(data.action.target);
          onClose();
        }
      } catch (err) {
        console.error("AI Search Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSemanticSearch();
  }, [debouncedQuery, saveRecentSearch, navigate, onClose]);

  const visibleResults = useMemo(() => {
    if (!results) return null;
    return Object.fromEntries(
      Object.entries(results).filter(([key]) => 
        (activeTab === "all" || key === activeTab) && Array.isArray(results[key])
      )
    );
  }, [results, activeTab]);

  const flattenedList = useMemo(() => {
    if (!visibleResults) return [];
    const list = [];
    Object.entries(visibleResults).forEach(([type, items]) => {
      items.forEach((item) => {
        list.push({ ...item, type });
      });
    });
    return list;
  }, [visibleResults]);

  const handleItemClick = (type, item) => {
    onClose();
    const routeMap = {
      quiz: "/quiz",
      roadmap: "/roadmap",
      assistant: "/assistant",
      resume: "/resume-analyzer",
      analytics: "/analytics",
      "skill-gap": "/skill-gap",
      profile: "/profile",
      dashboard: "/dashboard",
    };
    navigate(routeMap[type] || "/dashboard");
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (flattenedList.length || 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + (flattenedList.length || 1)) % (flattenedList.length || 1));
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (flattenedList[selectedIndex]) {
          const item = flattenedList[selectedIndex];
          handleItemClick(item.type, item);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, flattenedList, selectedIndex]);

  const hasResults = flattenedList.length > 0;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
        animate={{ opacity: 1, backdropFilter: "blur(20px)" }}
        exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[100] bg-slate-900/50 dark:bg-[#020617]/80"
        onClick={onClose}
      >
        <div className="flex min-h-screen items-start justify-center px-4 pt-16 md:pt-28" onClick={(e) => e.stopPropagation()}>
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="w-full max-w-3xl overflow-hidden rounded-[24px] border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0f172a]/95 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] outline-none ring-1 ring-slate-100 dark:ring-white/5"
          >
            {/* Spotlight Search Header */}
            <div className="relative border-b border-slate-200 dark:border-white/10 bg-transparent p-4 md:p-5">
              <div className="flex flex-1 items-center gap-4">
                <Search
                  className={`h-6 w-6 transition-colors ${loading ? "text-teal-400" : "text-slate-500"}`}
                />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Ask anything or use '>' for commands..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent text-lg md:text-xl font-medium text-slate-900 dark:text-white outline-none placeholder:text-slate-500 tracking-tight"
                />
                {query && (
                  <button
                    onClick={() => { setQuery(""); inputRef.current?.focus(); }}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-white"
                  >
                    <X size={14} />
                  </button>
                )}
                <div className="hidden items-center gap-2 md:flex">
                  <div className="flex items-center gap-1 rounded bg-white dark:bg-white/[0.04] px-2 py-1 text-[10px] font-bold text-slate-500">
                    <Command size={10} /> Esc
                  </div>
                  <button
                    onClick={onClose}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:text-white transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Sub-Filters */}
              <div className="mt-5 flex flex-wrap gap-2">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                      activeTab === tab.id
                        ? "bg-teal-500/10 text-teal-600 dark:text-teal-300 ring-1 ring-teal-500/30"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:bg-white/[0.06] hover:text-slate-900 dark:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading Shimmer Overlay */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-gradient-to-r from-transparent via-teal-500/10 to-transparent p-1"
                >
                  <p className="py-2 text-center text-[10px] font-bold uppercase tracking-widest text-teal-400">
                    <Sparkles className="inline-block mr-1 h-3 w-3" /> Cognitive Engine Synthesizing
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Results Body */}
            <div className="max-h-[60vh] overflow-y-auto px-4 py-6 md:px-5 custom-scrollbar">
              
              {/* Direct Answer Card */}
              <AnimatePresence>
                {results?.directAnswer && !loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 overflow-hidden rounded-2xl border border-teal-500/20 bg-teal-500/5 p-5 shadow-inner"
                  >
                    <h4 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-teal-400">
                      <Bot size={14} /> AI Perspective
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-teal-900 dark:text-teal-50">
                      {results.directAnswer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ZERO STATE */}
              {!query && (
                <div className="space-y-6">
                  {recentSearches.length > 0 && (
                    <Section icon={<Clock size={16} />} title="Recent Queries">
                      <div className="grid gap-1">
                        {recentSearches.map((term, index) => (
                          <SuggestionItem key={`${term}-${index}`} label={term} onClick={() => setQuery(term)} />
                        ))}
                      </div>
                    </Section>
                  )}

                  <Section icon={<TrendingUp size={16} />} title="Trending Intelligence">
                    <div className="flex flex-wrap gap-2">
                      {TRENDING_ITEMS.map((item) => (
                        <SuggestionPill key={item} label={item} onClick={() => setQuery(item)} />
                      ))}
                    </div>
                  </Section>
                </div>
              )}

              {/* ACTIVE STATE */}
              {query && !loading && (
                <div>
                  {hasResults ? (
                    <div className="space-y-6">
                      {Object.entries(visibleResults).map(([type, items]) =>
                        items?.length ? (
                          <div key={type}>
                            <h3 className="mb-3 pl-2 text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                              {type}
                            </h3>
                            <div className="grid gap-1">
                              {items.map((item) => {
                                // Calculate global index for highlight
                                const globalIndex = flattenedList.findIndex(f => f._id === item._id);
                                return (
                                  <ResultRow
                                    key={item._id}
                                    title={item.title || item.name}
                                    isHighlighted={globalIndex === selectedIndex}
                                    onClick={() => handleItemClick(type, item)}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        ) : null
                      )}
                    </div>
                  ) : query.trim().length > 1 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 dark:bg-white/[0.02] ring-1 ring-slate-200 dark:ring-white/10">
                        <SearchX size={28} className="text-slate-600" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                        Null Synthesis
                      </h3>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
                        The cognitive engine returned zero vectors for <strong className="text-teal-600 dark:text-teal-300">"{query}"</strong>.
                      </p>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Footer Commands */}
            <div className="border-t border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#020617] px-5 py-3 text-xs md:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3 text-slate-500">
                <span className="hidden items-center gap-2 md:flex">
                  Navigate with <kbd className="flex h-5 items-center justify-center rounded border border-slate-200 dark:border-white/10 bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-1.5 font-sans font-semibold">↑</kbd><kbd className="flex h-5 items-center justify-center rounded border border-slate-200 dark:border-white/10 bg-white shadow-sm dark:shadow-none dark:bg-white/5 px-1.5 font-sans font-semibold">↓</kbd>
                </span>
                <span className="flex items-center gap-2 font-bold uppercase tracking-widest text-teal-500/50">
                  <Sparkles size={12} /> Elite Command Palette
                </span>
              </div>
            </div>
            
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function Section({ icon, title, children }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 px-2 text-slate-600 dark:text-slate-400">
        <span className="text-teal-400">{icon}</span>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.15em]">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function SuggestionItem({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center justify-between rounded-xl p-3 text-left transition hover:bg-white shadow-sm dark:shadow-none dark:bg-white/5"
    >
      <span className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:text-white">
        <Search size={14} className="text-slate-500 group-hover:text-teal-400 transition-colors" />
        {label}
      </span>
      <ChevronRight size={14} className="opacity-0 transition -translate-x-2 text-slate-500 group-hover:opacity-100 group-hover:translate-x-0" />
    </button>
  );
}

function SuggestionPill({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 shadow-sm transition hover:border-teal-500/30 hover:bg-teal-500/10 hover:text-teal-700 dark:text-teal-200"
    >
      {label}
    </button>
  );
}

function ResultRow({ title, onClick, isHighlighted }) {
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left border transition ${
        isHighlighted 
        ? "border-teal-500/30 bg-teal-500/10" 
        : "border-transparent hover:border-slate-200 dark:border-white/10 hover:bg-white dark:bg-white/[0.04]"
      }`}
    >
      <span className={`text-sm font-semibold transition ${isHighlighted ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:text-white"}`}>
        {title}
      </span>
      <ChevronRight
        size={16}
        className={`transition ${isHighlighted ? "opacity-100 translate-x-0 text-teal-400" : "opacity-0 -translate-x-2 text-teal-400 group-hover:opacity-100 group-hover:translate-x-0"}`}
      />
    </button>
  );
}

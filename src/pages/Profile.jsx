import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Briefcase,
  Target,
  PenSquare,
  Save,
  ShieldCheck,
  Camera,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useUserData } from "../context/UserDataContext";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";

function Profile() {
  const { user } = useAuth();
  const { quizData, updateProfile } = useUserData();
  usePageTitle("Profile");

  const fallbackProfile = useMemo(
    () => ({
      name: user?.name || "John Doe",
      email: user?.email || "john@example.com",
      role: quizData?.career || "Frontend Developer",
      level: quizData?.level || "Intermediate",
      bio: "Focused on building strong frontend skills and creating polished user experiences.",
      goals:
        "Improve React fundamentals, build better projects, and grow toward production-ready development.",
    }),
    [user, quizData]
  );

  const [profile, setProfile] = useState(fallbackProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const res = await fetch(`${API_BASE}/profile`);
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }

        const data = await res.json();
        setProfile({
          name: data.name || fallbackProfile.name,
          email: data.email || fallbackProfile.email,
          role: data.role || fallbackProfile.role,
          level: data.level || fallbackProfile.level,
          bio: data.bio || fallbackProfile.bio,
          goals: data.goals || fallbackProfile.goals,
          profilePicture: data.profilePicture || "",
        });
      } catch (error) {
        console.error("Profile fetch error:", error);
        setLoadError(error.message || "Unable to load profile");
        setProfile({ ...fallbackProfile, profilePicture: "" });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [fallbackProfile]);

  const handleChange = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setSaveMessage("");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleChange("profilePicture", reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveMessage("");

      const res = await fetch(`${API_BASE}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to save profile");
      }

      setSaveMessage("Profile saved successfully.");
      // Sync updated name/role/level into global context
      updateProfile({
        name: profile.name,
        career: profile.role,
        level: profile.level,
        bio: profile.bio,
      });
    } catch (error) {
      console.error("Profile save error:", error);
      setSaveMessage(error.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white transition-colors duration-200 md:px-10">
        <div className="relative mx-auto max-w-6xl">
          <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
            Loading profile...
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            Fetching your latest profile details.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-[#020617] px-6 py-8 text-slate-900 dark:text-white transition-colors duration-200 md:px-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(45,212,191,0.08),transparent_30%),linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent_30%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-teal-600 dark:text-teal-300 backdrop-blur-xl">
            <User size={14} />
            Profile
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight md:text-5xl">
            Your profile
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400 md:text-base">
            Manage your personal details, career direction, and goals in one place.
          </p>

          {loadError && (
            <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              {loadError}. Showing fallback profile data.
            </div>
          )}
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
          <GlassCard>
            <div className="flex flex-col items-center text-center">
              <label className="group relative flex h-28 w-28 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300 ring-2 ring-transparent transition hover:ring-teal-500/50">
                {profile.profilePicture ? (
                  <img src={profile.profilePicture} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <User size={38} />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                  <Camera size={20} className="text-slate-900 dark:text-white" />
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>

              <h2 className="mt-5 text-2xl font-semibold">{profile.name}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{profile.email}</p>

              <div className="mt-6 w-full space-y-3">
                <InfoPill icon={Briefcase} label="Career Path" value={profile.role} />
                <InfoPill icon={Target} label="Current Level" value={profile.level} />
                <InfoPill icon={ShieldCheck} label="Status" value="Active Learner" />
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm dark:shadow-none dark:bg-white/5 text-teal-600 dark:text-teal-300">
                <PenSquare size={18} />
              </div>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">Edit details</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Keep your information and direction up to date.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Full Name"
                icon={User}
                value={profile.name}
                onChange={(value) => handleChange("name", value)}
              />
              <Field
                label="Email Address"
                icon={Mail}
                value={profile.email}
                onChange={(value) => handleChange("email", value)}
              />
              <Field
                label="Career Path"
                icon={Briefcase}
                value={profile.role}
                onChange={(value) => handleChange("role", value)}
              />
              <Field
                label="Current Level"
                icon={Target}
                value={profile.level}
                onChange={(value) => handleChange("level", value)}
              />
            </div>

            <div className="mt-5 grid gap-5">
              <TextAreaField
                label="Short Bio"
                value={profile.bio}
                onChange={(value) => handleChange("bio", value)}
              />
              <TextAreaField
                label="Career Goals"
                value={profile.goals}
                onChange={(value) => handleChange("goals", value)}
              />
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-slate-500">{saveMessage || "Changes will be saved to the backend."}</p>

              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Save size={16} />
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </GlassCard>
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

function InfoPill({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="text-teal-600 dark:text-teal-300">
          <Icon size={16} />
        </div>
        <span className="text-sm text-slate-600 dark:text-slate-400">{label}</span>
      </div>
      <span className="text-sm font-medium text-slate-900 dark:text-white">{value}</span>
    </div>
  );
}

function Field({ label, icon: Icon, value, onChange }) {
  return (
    <div>
      <label className="mb-2 block text-sm text-slate-600 dark:text-slate-400">{label}</label>
      <div className="flex items-center rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-3">
        <Icon className="mr-3 h-4 w-4 text-slate-500" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-slate-900 dark:text-white outline-none placeholder:text-slate-500"
        />
      </div>
    </div>
  );
}

function TextAreaField({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-2 block text-sm text-slate-600 dark:text-slate-400">{label}</label>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] px-4 py-3 text-slate-900 dark:text-white outline-none placeholder:text-slate-500"
      />
    </div>
  );
}

export default Profile;

import { API_BASE } from "../config";

function getAuthHeaders() {
  const token = localStorage.getItem("userToken");
  return {
    "Content-Type": "application/json",
    ...(token ? { "Authorization": `Bearer ${token}` } : {})
  };
}

export async function fetchDashboard(data = {}) {
  const res = await fetch(`${API_BASE}/dashboard`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to fetch dashboard");
  return res.json();
}

export async function fetchSkillGap(data = {}) {
  const res = await fetch(`${API_BASE}/skill-gap`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to fetch skill gap");
  return res.json();
}

export async function fetchAnalytics(data = {}) {
  const res = await fetch(`${API_BASE}/analytics`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to fetch analytics");
  return res.json();
}

export async function askAssistant(message, career, level) {
  const res = await fetch(`${API_BASE}/assistant`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ message, career, level }),
  });

  if (!res.ok) throw new Error("Failed to get assistant response");
  return res.json();
}

export async function fetchOnboarding() {
  const res = await fetch(`${API_BASE}/onboarding`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error("Failed to fetch onboarding");
  return res.json();
}

export async function saveOnboarding(data) {
  const res = await fetch(`${API_BASE}/onboarding`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error("Failed to save onboarding");
  return res.json();
}

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";
import { createRequire } from "module";

import jwt from "jsonwebtoken";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

dotenv.config();

// Purely stateless backend. No data is stored here.
// User data is managed by the browser (localStorage).

const JWT_SECRET = process.env.JWT_SECRET || "your_super_secret_jwt_key";

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized missing or invalid token" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

const app = express();
const PORT = process.env.PORT || 5000;

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3";

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

function parseJsonResponse(text) {
  let cleaned = text.replace(/\x60\x60\x60(?:json)?\s*([\s\S]*?)\x60\x60\x60/g, '$1').trim();
  // If the LLM still output generic text before/after the JSON block, try capturing just the first `{` to the last `}`
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  return JSON.parse(cleaned);
}

// --- AI Helper: Gemini first, Ollama fallback ---
const OLLAMA_API_KEY = process.env.OLLAMA_API_KEY || "";

async function callOllama(prompt) {
  // Build the endpoint URL
  // Cloud: https://ollama.com/api/generate
  // Local: http://localhost:11434/api/generate
  const isCloud = OLLAMA_BASE_URL.includes("ollama.com");
  const url = isCloud
    ? `${OLLAMA_BASE_URL}/generate`
    : `${OLLAMA_BASE_URL}/api/generate`;

  // Build headers — add Authorization for cloud API
  const headers = { "Content-Type": "application/json" };
  if (OLLAMA_API_KEY && OLLAMA_API_KEY !== "your_ollama_api_key_here") {
    headers["Authorization"] = `Bearer ${OLLAMA_API_KEY}`;
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: false,
      options: { temperature: 0 },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(
      `Ollama request failed (${res.status}): ${errBody.slice(0, 200)}`
    );
  }

  const data = await res.json();
  return data.response;
}

async function generateAI(prompt, fileBuffer = null, mimeType = null) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }
  try {
    let contents = prompt;
    if (fileBuffer && mimeType) {
      contents = [
        {
          inlineData: {
            data: fileBuffer.toString("base64"),
            mimeType,
          },
        },
        prompt,
      ];
    }

    // Try Gemini first
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: { temperature: 0 },
    });
    return response.text;
  } catch (error) {
    const msg = error?.message || "";
    const isQuotaError =
      error?.status === 429 ||
      msg.includes("RESOURCE_EXHAUSTED") ||
      msg.includes("quota") ||
      msg.includes("429");

    if (isQuotaError) {
      console.warn("Gemini quota exceeded — falling back to Ollama...");
      try {
        // If file was provided but we fall back to Ollama, Ollama won't see the file visually.
        // The calling function should ideally pass fallback text in the prompt.
        return await callOllama(prompt);
      } catch (ollamaError) {
        console.error("Ollama fallback also failed:", ollamaError.message);
        throw new Error(
          "Both Gemini (quota exceeded) and Ollama failed. Check your Ollama API key or local setup."
        );
      }
    }

    // Non-quota Gemini error — still try Ollama
    console.warn("Gemini error — trying Ollama fallback...", msg);
    try {
      return await callOllama(prompt);
    } catch (ollamaError) {
      throw error; // Throw original Gemini error if Ollama also fails
    }
  }
}

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.get("/api", (req, res) => {
  res.json({
    message: "API is running",
    routes: [
      "/api/health",
      "/api/dashboard",
      "/api/skill-gap",
      "/api/analytics",
      "/api/profile",
      "/api/onboarding",
      "/api/auth/register",
      "/api/auth/login",
      "/api/resume-analyzer",
      "/api/assistant",
      "/api/quiz/generate",
      "/api/quiz/evaluate",
      "/api/roadmap",
    ],
  });
});

app.post("/api/search", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim().length === 0) {
      return res.json({ careers: [], skills: [], roadmaps: [], projects: [] });
    }

    const prompt = `Act as an elite tech industry command palette and search engine. The user typed: "${query}".

Identify the intent:
1. If the user is asking a direct question (e.g., "What is Docker?", "Explain REST"), provide a concise 2-sentence "directAnswer".
2. If the user is typing a command (starting with ">", e.g., "> roadmap", "> analytics", "> resume"), provide an "action" with type "route" and target (e.g., "/roadmap", "/analytics", "/resume-analyzer").
3. Otherwise, perform a semantic search for careers, skills, roadmaps, and projects.

Return ONLY a JSON object with this structure:
{
  "directAnswer": "concise explanation if it's a question, else null",
  "action": { "type": "route", "target": "string path" } or null,
  "careers": [ { "_id": "id", "name": "matching career" } ],
  "skills": [ { "_id": "id", "name": "matching skill" } ],
  "roadmaps": [ { "_id": "id", "title": "matching roadmap" } ],
  "projects": [ { "_id": "id", "title": "matching project" } ]
}

Rules:
- Generate 1-4 highly relevant items for careers/skills/roadmaps/projects.
- Use lowercase, dashed _ids.
- If a category is empty, return [].
- BE FAST and PROFESSIONAL.`;

    const aiText = await generateAI(prompt);
    const aiData = parseJsonResponse(aiText);

    res.json({
      directAnswer: aiData.directAnswer || null,
      action: aiData.action || null,
      careers: aiData.careers || [],
      skills: aiData.skills || [],
      roadmaps: aiData.roadmaps || [],
      projects: aiData.projects || [],
    });
  } catch (error) {
    console.error("Semantic search failed:", error);
    res.json({
      directAnswer: null,
      action: null,
      careers: [{ _id: "frontend", name: "Frontend Developer" }],
      skills: [{ _id: "react", name: "React" }],
      roadmaps: [{ _id: "web-dev", title: "Web Dev Roadmap" }],
      projects: [{ _id: "portfolio", title: "Portfolio Builder" }],
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, message: "Backend is running" });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ message: "Name and email are required" });
    
    // No checking if user exists—always allow!
    const token = jwt.sign({ userId: "stateless_" + Date.now(), email }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: { name, email }, // Echo back to frontend for LocalStorage
    });
  } catch(error) { 
    console.error("Register Error:", error);
    res.status(500).json({ message: "Server error: " + error.message }); 
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });
    
    // Always succeed
    const token = jwt.sign({ userId: "stateless_" + Date.now(), email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      message: "Login successful",
      token,
      user: { name: "User", email }, // Fallback name
    });
  } catch(error) { 
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error: " + error.message }); 
  }
});

app.get("/api/onboarding", authMiddleware, async (req, res) => {
  // Return empty or default. Frontend handles its own state.
  res.json({});
});

app.post("/api/onboarding", authMiddleware, async (req, res) => {
  const { name, experience, goals, skills, industry } = req.body;
  if (!name || !experience || !Array.isArray(goals) || !Array.isArray(skills) || !industry) {
    return res.status(400).json({ message: "All onboarding fields are required" });
  }

  return res.json({ message: "Onboarding simulation successful", onboarding: req.body });
});

app.get("/api/profile", authMiddleware, async (req, res) => {
  res.json({ name: "User", email: req.user.email });
});

app.put("/api/profile", authMiddleware, async (req, res) => {
  // Just confirm success.
  res.json({ message: "Profile update simulation successful", profile: req.body });
});

app.post("/api/dashboard", authMiddleware, async (req, res) => {
  try {
    const onboardingData = req.body.onboardingData || {};
    const profileData = req.body.profileData || {};
    const userName = req.body.name || req.user.name || "User";

    let career = onboardingData.industry || profileData.role || "Frontend Developer";
    let level = onboardingData.experience || profileData.level || "Intermediate";

    const hasSkills = onboardingData.skills?.length > 0;
    const hasGoals = onboardingData.goals?.length > 0;
    const hasIndustry = !!onboardingData.industry;
    const profileCompleteness = 40 + (hasSkills ? 15 : 0) + (hasGoals ? 15 : 0) + (hasIndustry ? 10 : 0);

    const levelMultiplier = level === "Advanced" ? 1.15 : level === "Beginner" ? 0.8 : 1;
    const matchScore = Math.min(Math.round(profileCompleteness * levelMultiplier), 95);
    const roadmapProgress = Math.min(Math.round((profileCompleteness - 10) * 0.7), 85);
    const resumeScore = Math.min(Math.round(profileCompleteness * 0.9), 90);
    const skillGapScore = Math.min(Math.round(profileCompleteness * 0.85), 88);

    const user = { name: userName, career, matchScore, roadmapProgress, quizLevel: level, resumeScore, skillGapScore };

    const prompt = `Generate comprehensive dashboard data for a career guidance platform.

User profile:
- Name: ${userName}
- Target career: ${career}
- Current level: ${level}
- Goals: ${onboardingData.goals?.join(", ") || "Not specified"}
- Skills: ${onboardingData.skills?.join(", ") || "Not specified"}
- Industry: ${onboardingData.industry || "Not specified"}
- Career match score: ${matchScore}%`;

    // Try AI block
    try {
      const aiText = await generateAI(prompt + `\nReturn valid JSON... (abbreviated here for logic but keep strict)`);
      const aiData = parseJsonResponse(aiText);
      return res.json({
        user,
        heroText: aiData.heroText || "Dashboard loaded.",
        dailyTip: aiData.dailyTip || { title: "Build something", description: "Practice makes perfect.", category: "skills" },
        weeklyFocus: aiData.weeklyFocus || { title: "Focus", tasks: ["Learn"], progress: 50 },
        insights: aiData.insights || [],
        recentActivity: aiData.recentActivity || [],
        analytics: aiData.analytics || [{ label: "Career Match", value: matchScore }, { label: "Resume", value: resumeScore }, { label: "Skill Gap", value: skillGapScore }],
        skillGapPreview: aiData.skillGapPreview || [],
        careerComparison: aiData.careerComparison || [{ label: career, value: matchScore, active: true }],
        recommendedResources: aiData.recommendedResources || [],
        motivationalQuote: aiData.motivationalQuote || { text: "Keep going", author: "CareerCraft" },
        goals: onboardingData.goals || [],
        skills: onboardingData.skills || [],
        industry: onboardingData.industry || ""
      });
    } catch(e) {
      // Fallback
      return res.json({
        user,
        heroText: "Dashboard fallback.",
        dailyTip: { title: "Build something", description: "Practice makes perfect.", category: "skills" },
        weeklyFocus: { title: "Focus", tasks: ["Learn"], progress: 50 },
        insights: [],
        recentActivity: [],
        analytics: [{ label: "Career Match", value: matchScore }, { label: "Resume", value: resumeScore }, { label: "Skill Gap", value: skillGapScore }],
        skillGapPreview: [],
        careerComparison: [{ label: career, value: matchScore, active: true }],
        recommendedResources: [],
        motivationalQuote: { text: "Keep going", author: "CareerCraft" },
        goals: onboardingData.goals || [],
        skills: onboardingData.skills || [],
        industry: onboardingData.industry || ""
      });
    }
  } catch (error) {
    res.status(500).json({ message: "Dashboard generation error" });
  }
});

app.post("/api/analytics", authMiddleware, async (req, res) => {
  try {
    const onboardingData = req.body || {};
    const profileData = req.body || {};
    
    const career = req.body?.career || onboardingData.industry || profileData.role || "Frontend Developer";
    const level = req.body?.level || onboardingData.experience || profileData.level || "Intermediate";

    return res.json({
      synopsis: "Market conditions indicate strong tailwinds. Focus on closing immediate technical gaps to outpace industry demand curves.",
      userResumeScore: 68,
      skillMatch: [
        { name: "Frontend", value: 78, resources: [{ title: "React Docs", url: "#" }] },
        { name: "Backend", value: 52, resources: [{ title: "Node.js Guide", url: "#" }] },
        { name: "Data", value: 44, resources: [{ title: "SQL Basics", url: "#" }] },
        { name: "DevOps", value: 65, resources: [{ title: "Docker 101", url: "#" }] }
      ],
      industryDemand: [
        { name: "Jan", demand: 60, userScore: 50 },
        { name: "Feb", demand: 65, userScore: 55 },
        { name: "Mar", demand: 72, userScore: 65 },
        { name: "Apr", demand: 75, userScore: 68 },
        { name: "May", demand: 82, userScore: 75 },
        { name: "Jun", demand: 88, userScore: 82 },
      ],
      userProgress: [
        { name: "Week 1", progress: 20 },
        { name: "Week 2", progress: 32 },
        { name: "Week 3", progress: 48 },
        { name: "Week 4", progress: 61 },
      ],
      careerComparison: [
        { name: career, score: 78 },
        { name: "React Engineer", score: 85 },
        { name: "UI Developer", score: 72 },
      ],
    });
  } catch(e) { res.status(500).json({ message: "Analytics DB Error" }); }
});

app.post("/api/resume-analyzer", upload.single("pdf"), async (req, res) => {
  try {
    const { career, level } = req.body;
    let resumeText = req.body.resumeText;
    let fileBuffer = null;
    let mimeType = null;

    // If a PDF file is uploaded, extract the text using pdf-parse as a fallback
    // and also keep the buffer for Gemini native PDF analysis.
    if (req.file) {
      fileBuffer = req.file.buffer;
      mimeType = req.file.mimetype;
      try {
        const pdfData = await pdfParse(req.file.buffer);
        resumeText = pdfData.text || "";
      } catch (pdfErr) {
        console.error("pdf-parse failed:", pdfErr.message);
        resumeText = "";
      }
    }

    const cleanedText = resumeText ? resumeText.replace(/\s+/g, " ").trim() : "";
    console.log(`[Diagnostic] Extracted text length: ${cleanedText.length}`);

    // If there is NO file buffer and the text is too short, return failure
    if (!fileBuffer && (!cleanedText || cleanedText.length < 50)) {
      return res.json({
        score: 0,
        matchScore: 0,
        matchedSkills: [],
        missingSkills: [],
        keywordSuggestions: ["Please upload a valid PDF with selectable text.", "Ensure the document is not an image."],
        improvements: ["Resume contained zero readable text, triggered validation failure."],
        summary: "Document unreadable. Please ensure your PDF is text-based and not a scanned image.",
        reasoning_log: "Resume contained less than 50 characters, triggered validation failure."
      });
    }

    const targetCareer = career || "Frontend Developer";
    const userLevel = level || "Intermediate";

    const jobDescription = `Target Role: ${targetCareer}\nLevel: ${userLevel}`;

    const prompt = `You are an expert, highly accurate Applicant Tracking System (ATS). Evaluate the candidate's Resume against the Job Description (JD).
STEP 1: SEMANTIC SKILL MATCHING
Identify core skills in the JD. Scan the resume for these skills using semantic matching (e.g., treat 'Node.js' and 'Node', or 'React' and 'ReactJS', as the same). Do not penalize for formatting or phrasing differences.
STEP 2: SCORING RUBRIC
- Skills Match (50%): Ratio of found required skills vs. total required skills.
- Experience Match (30%): Does the candidate's years of experience align with the JD requirements?
- Impact & Context (20%): Does the resume demonstrate measurable results or relevant project context?
STEP 3: OUTPUT FORMAT
Output strictly as a valid JSON object with no markdown wrappers. Schema:
{
  "reasoning_log": "Step-by-step math of the 50/30/20 rubric calculation.",
  "matchScore": <integer 0-100>,
  "matchedSkills": ["<skill1>", "<skill2>"],
  "missingSkills": ["<skill1>"],
  "improvements": ["<insightful AI improvement 1>", "<insightful AI improvement 2>"],
  "summary": "A 2-sentence objective summary of the evaluation."
}

---
INPUT DATA:
Job Description:
${jobDescription}

Resume Text (Context if needed):
${cleanedText}`;

    // Send both the prompt and the file directly to Gemini!
    const aiText = await generateAI(prompt, fileBuffer, mimeType);
    
    let result;
    try {
      result = parseJsonResponse(aiText);
      console.log(`[Diagnostic] JSON sanitization successful: true`);
    } catch (parseErr) {
      console.error(`[Diagnostic] JSON sanitization successful: false`);
      console.error(`[Diagnostic] Raw AI Output: ${aiText}`);
      
      // Return 500 so the client knows it actually failed, rather than silently defaulting to 0
      return res.status(500).json({ message: "Failed to parse AI response into valid JSON." });
    }
    
    console.log(`[Diagnostic] AI Reasoning Log: ${result.reasoning_log}`);

    return res.json({
      score: result.matchScore !== undefined ? result.matchScore : 55,
      level: userLevel,
      matchedSkills: result.matchedSkills || [],
      missingSkills: result.missingSkills || [],
      keywordSuggestions: result.missingSkills || ["Optimize missing keywords"],
      improvements: result.improvements || [result.reasoning_log || "Add measurable results to boost score."],
      summary: result.summary || "Analysis complete",
    });
  } catch (error) {
    console.error("Resume analysis error:", error);
    
    return res.json({
      score: 0,
      matchScore: 0,
      level: "Intermediate",
      matchedSkills: [],
      missingSkills: [],
      keywordSuggestions: ["Analysis failed.", "Make sure the file is a valid PDF."],
      improvements: ["Analysis could not be completed for this document."],
      summary: "Document invalid or analysis failed.",
      reasoning_log: "System fallback triggered due to exception."
    });
  }
});

app.post("/api/assistant", async (req, res) => {
  try {
    const { message, career, level } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    const prompt = `You are a helpful career assistant for CareerCraft.
The user is targeting ${career || "a tech career"} and is currently at ${level || "an intermediate"} level.
Give a practical, calm, and concise response that helps them take the next step.

User question: ${message}`;

    const aiText = await generateAI(prompt);

    return res.json({
      reply: aiText,
    });
  } catch (error) {
    console.error("Assistant error:", error);

    const errorMsg = error?.message || "";
    const statusCode = error?.status || error?.error?.code || 500;

    // Detect quota / rate-limit errors from Gemini API
    const isQuotaError =
      statusCode === 429 ||
      errorMsg.includes("RESOURCE_EXHAUSTED") ||
      errorMsg.includes("quota") ||
      errorMsg.includes("rate");

    if (isQuotaError) {
      return res.status(429).json({
        message:
          "The AI assistant has reached its usage limit. Please wait a minute and try again.",
        reply:
          "I'm temporarily unavailable due to high usage. Please wait about a minute and try again — I'll be ready to help!",
      });
    }

    return res.status(500).json({
      message: "Failed to get assistant response. Please try again.",
      reply:
        "Something went wrong on my end. Please try your question again in a moment.",
    });
  }
});

app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { domain } = req.body;

    if (!domain || !domain.trim()) {
      return res.status(400).json({ message: "Domain is required" });
    }

    const prompt = `Generate a standard career assessment quiz for the domain "${domain}".

Requirements:
- exactly 10 multiple-choice questions
- each question should assess practical readiness, concepts, tools, workflows, and role awareness
- suitable for classifying a user as Beginner, Intermediate, or Advanced
- 4 options per question
- every option must include:
  - id: unique string like "q1_a", "q1_b"
  - label: user-facing answer text
  - level: one of "beginner", "intermediate", "advanced"
- return only valid JSON in this exact format:

{
  "title": "string",
  "subtitle": "string",
  "questions": [
    {
      "id": "q1",
      "question": "string",
      "options": [
        { "id": "q1_a", "label": "string", "level": "beginner" },
        { "id": "q1_b", "label": "string", "level": "intermediate" },
        { "id": "q1_c", "label": "string", "level": "advanced" },
        { "id": "q1_d", "label": "string", "level": "intermediate" }
      ]
    }
  ]
}`;

    const aiText = await generateAI(prompt);

    const quiz = parseJsonResponse(aiText);

    if (!quiz.questions || quiz.questions.length < 10) {
      return res.status(500).json({
        message: "AI did not return enough quiz questions",
      });
    }

    return res.json(quiz);
  } catch (error) {
    console.error("Quiz generation error:", error);
    return res.status(500).json({
      message: error?.message || "Failed to generate quiz",
    });
  }
});

app.post("/api/quiz/evaluate", async (req, res) => {
  try {
    const { domain, answers } = req.body;

    if (!domain || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        message: "Domain and answers are required",
      });
    }

    let beginnerScore = 0;
    let intermediateScore = 0;
    let advancedScore = 0;

    for (const item of answers) {
      if (item.selectedAnswer === "beginner") beginnerScore += 1;
      if (item.selectedAnswer === "intermediate") intermediateScore += 1;
      if (item.selectedAnswer === "advanced") advancedScore += 1;
    }

    let level = "Intermediate";

    if (advancedScore >= 5) {
      level = "Advanced";
    } else if (beginnerScore >= 5) {
      level = "Beginner";
    }

    const prompt = `A user completed a 10-question career quiz for "${domain}".

Their classification result is:
- Beginner score: ${beginnerScore}
- Intermediate score: ${intermediateScore}
- Advanced score: ${advancedScore}
- Final level: ${level}

Generate a short performance evaluation in valid JSON only with this format:
{
  "summary": "string",
  "strengths": ["string", "string", "string"],
  "improvements": ["string", "string", "string"]
}

The summary should explain why they are ${level}.
Strengths should be realistic.
Improvements should be practical next steps.`;

    const aiText = await generateAI(prompt);

    const evaluation = parseJsonResponse(aiText);

    return res.json({
      result: {
        domain,
        level,
        score: Math.max(beginnerScore, intermediateScore, advancedScore),
        summary: evaluation.summary,
        strengths: evaluation.strengths || [],
        improvements: evaluation.improvements || [],
      },
    });
  } catch (error) {
    console.error("Quiz evaluation error:", error);
    return res.status(500).json({
      message: error?.message || "Failed to evaluate quiz",
    });
  }
});

app.post("/api/roadmap", async (req, res) => {
  try {
    const { career, level } = req.body;

    if (!career || !career.trim()) {
      return res.status(400).json({ message: "Career is required" });
    }

    const prompt = `Generate a personalized roadmap for a user targeting "${career}" at "${level || "Intermediate"}" level.

Return valid JSON only in this exact format:
{
  "steps": [
    {
      "title": "string",
      "status": "completed",
      "desc": "string",
      "items": ["string", "string", "string"]
    },
    {
      "title": "string",
      "status": "current",
      "desc": "string",
      "items": ["string", "string", "string"]
    },
    {
      "title": "string",
      "status": "upcoming",
      "desc": "string",
      "items": ["string", "string", "string"]
    },
    {
      "title": "string",
      "status": "upcoming",
      "desc": "string",
      "items": ["string", "string", "string"]
    },
    {
      "title": "string",
      "status": "upcoming",
      "desc": "string",
      "items": ["string", "string", "string"]
    }
  ],
  "insights": {
    "currentFocus": {
      "title": "string",
      "desc": "string"
    },
    "recommendedThisWeek": ["string", "string", "string"],
    "nextMilestone": "string"
  }
}

Rules:
- exactly 5 roadmap steps
- exactly 1 step should have status "completed"
- exactly 1 step should have status "current"
- remaining steps should be "upcoming"
- make the roadmap practical and career-specific
- keep all outputs short and useful`;

    const aiText = await generateAI(prompt);

    const roadmap = parseJsonResponse(aiText);

    return res.json(roadmap);
  } catch (error) {
    console.error("Roadmap generation error:", error);
    
    // Robust fallback if AI limit is reached
    return res.json({
      steps: [
        {
          title: "Build Core Foundations",
          status: "completed",
          desc: "Understand fundamentals and development workflow basics.",
          items: ["Basics", "Core concepts", "Practice"]
        },
        {
          title: "Strengthen Core Skills",
          status: "current",
          desc: `Deepen your main concepts and tools for ${career || "the role"}.`,
          items: ["Role concepts", "Hands-on practice", "Problem solving"]
        },
        {
          title: "Work With Real Projects",
          status: "upcoming",
          desc: "Apply your knowledge to meaningful portfolio-ready work.",
          items: ["Projects", "Case studies", "Execution"]
        },
        {
          title: "Advanced Concepts",
          status: "upcoming",
          desc: `Master complex architecture relevant to a ${level || "Intermediate"} developer.`,
          items: ["Architecture", "Performance", "Best Practices"]
        },
        {
          title: "Prepare for Opportunities",
          status: "upcoming",
          desc: "Polish your profile, resume, and interview readiness.",
          items: ["Resume", "Portfolio", "Interviews"]
        }
      ],
      insights: {
        currentFocus: {
          title: "Strengthen your current fundamentals",
          desc: "Build consistency in your main role-specific skills before moving to harder project work."
        },
        recommendedThisWeek: [
          "Complete one focused practice session",
          "Review one core concept in depth",
          "Build a small practical task"
        ],
        nextMilestone: "Complete one portfolio-ready practical project"
      }
    });
  }
});
app.post("/api/skill-gap", authMiddleware, async (req, res) => {
  try {
    const onboardingData = req.body || {};
    const profileData = req.body || {};

    const career = req.body?.career || onboardingData.industry || profileData.role || "Frontend Developer";
    const userSkills = Array.isArray(req.body?.userSkills) && req.body.userSkills.length ? req.body.userSkills : onboardingData.skills || [];

    return res.json({
      career,
      requiredSkills: ["React", "JavaScript", "CSS", "APIs"],
      userSkills,
      missingSkills: ["APIs"],
      strengthPercentage: 75,
      suggestions: ["Practice REST API integration", "Build one API-driven React project"],
      insights: {
        summary: "Your current profile shows clear progress.",
        currentStrength: userSkills[0] || "Core fundamentals",
        topPriority: "APIs",
        marketReadiness: "High"
      },
      learningPlan: ["Choose one missing skill and practice."],
      roleBenchmarks: [
        { label: "Core Skills", value: 80 },
        { label: "Tools", value: 70 },
        { label: "Practical Readiness", value: 65 },
        { label: "Hiring Readiness", value: 60 }
      ]
    });
  } catch (err) { res.status(500).json({ message: "Error" }); }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
import fs from 'fs';

let content = fs.readFileSync('server.js', 'utf8');

content = content.replace(
  `import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

dotenv.config();

// Configure multer for file uploads in memory
const upload = multer({ storage: multer.memoryStorage() });`,
  `import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";
import { createRequire } from "module";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "./models/User.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

dotenv.config();

mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/careercraft")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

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

// Configure multer for file uploads in memory, 5MB limit
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});`
);

content = content.replace(
  `let userData = {
  name: "Kusuma",
  email: "kusuma.010805@gmail.com",
};

let profileData = {
  name: "Kusuma",
  email: "kusuma.010805@gmail.com",
  role: "Frontend Developer",
  level: "Intermediate",
  bio: "Focused on building strong frontend skills and creating polished user experiences.",
  goals:
    "Improve React fundamentals, build better projects, and grow toward production-ready development.",
  profilePicture: "",
};

let onboardingData = {
  name: "",
  experience: "",
  goals: [],
  skills: [],
  industry: "",
};`,
  `// Global variables removed in favor of MongoDB User collection`
);

content = content.replace(
  `async function generateAI(prompt, fileBuffer = null, mimeType = null) {
  try {
    let contents = prompt;`,
  `async function generateAI(prompt, fileBuffer = null, mimeType = null) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }
  try {
    let contents = prompt;`
);

fs.writeFileSync('server.js', content, 'utf8');
console.log('Phase 1 patched');

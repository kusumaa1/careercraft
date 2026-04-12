import fs from 'fs';

let content = fs.readFileSync('server.js', 'utf8');

// Replace register route
content = content.replace(
  /app\.post\("\/api\/auth\/register"[\s\S]*?\}\);/,
  `app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "All fields are required" });
    
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: { name: user.name, email: user.email },
    });
  } catch(error) { res.status(500).json({ message: "Server error" }); }
});`
);

// Replace login route
content = content.replace(
  /app\.post\("\/api\/auth\/login"[\s\S]*?\}\);/,
  `app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });
    
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      message: "Login successful",
      token,
      user: { name: user.name, email: user.email },
    });
  } catch(error) { res.status(500).json({ message: "Server error" }); }
});`
);

// Replace onboarding GET route
content = content.replace(
  /app\.get\("\/api\/onboarding"[\s\S]*?\}\);/,
  `app.get("/api/onboarding", authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.userId);
  res.json(user ? user.onboardingData : {});
});`
);

// Replace onboarding POST route
content = content.replace(
  /app\.post\("\/api\/onboarding"[\s\S]*?\n\}\);/,
  `app.post("/api/onboarding", authMiddleware, async (req, res) => {
  const { name, experience, goals, skills, industry } = req.body;
  if (!name || !experience || !Array.isArray(goals) || !Array.isArray(skills) || !industry) {
    return res.status(400).json({ message: "All onboarding fields are required" });
  }

  const user = await User.findById(req.user.userId);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.name = name;
  user.onboardingData = { experience, goals, skills, industry };
  
  // Set defaults in profileData
  if(!user.profileData.role) user.profileData.role = industry || "Frontend Developer";
  user.profileData.level = experience;
  user.profileData.goals = goals.join(", ");
  user.profileData.bio = \`Interested in building a career in \${industry} with a focus on \${skills.slice(0, 3).join(", ")}.\`;

  await user.save();
  return res.json({ message: "Onboarding saved successfully", onboarding: user.onboardingData });
});`
);

// Replace profile GET route
content = content.replace(
  /app\.get\("\/api\/profile"[\s\S]*?\}\);/,
  `app.get("/api/profile", authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.userId);
  res.json(user ? { name: user.name, email: user.email, ...user.profileData } : {});
});`
);

// Replace profile PUT route
content = content.replace(
  /app\.put\("\/api\/profile"[\s\S]*?\}\);/,
  `app.put("/api/profile", authMiddleware, async (req, res) => {
  const { name, email, role, level, bio, goals, profilePicture } = req.body;
  const user = await User.findById(req.user.userId);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (name) user.name = name;
  if (role) user.profileData.role = role;
  if (level) user.profileData.level = level;
  if (bio !== undefined) user.profileData.bio = bio;
  if (goals !== undefined) user.profileData.goals = goals;
  if (profilePicture !== undefined) user.profileData.profilePicture = profilePicture;

  await user.save();
  res.json({ message: "Profile updated successfully", profile: { name: user.name, ...user.profileData } });
});`
);

fs.writeFileSync('server.js', content, 'utf8');
console.log('Phase 2 patched');

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { OAuth2Client } = require('google-auth-library');
const authMiddleware = require('../middleware/authmiddleware');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ── SCHEMA DEFINITION ────────────────────────────────────────────────────────
// Explicitly defining sub-schemas prevents "CastErrors" for nested AI data
const ResourceSchema = new mongoose.Schema({
  name: String,
  url: String,
  type: String,
  platform: String
});

const RoadmapItemSchema = new mongoose.Schema({
  month: Number,
  goal: String,
  theme: String,
  weeklyTasks: [String],
  action: String,
  resources: [ResourceSchema], // Nested Resource objects
  milestone: String,
  isCompleted: { type: Boolean, default: false }
});

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String },
  name: { type: String },
  avatar: { type: String },
  roadmap: {
    targetDomain: String,
    missingSkills: [String],
    missingSkillsDetailed: [{
      skill: String, 
      priority: String, 
      timeToLearn: String, 
      why: String
    }],
    overallReadinessScore: { type: Number, default: 0 },
    roadmapData: [RoadmapItemSchema], // Uses the defined sub-schema
    interviewPrep: {
      technicalTopics: [String],
      practiceLinks: [{ name: String, url: String, focus: String }]
    },
    careerInsights: {
      averageSalary: String,
      topHiringCompanies: [String],
      jobGrowth: String,
      keyTechnologies: [String]
    }
  }
}, { timestamps: true });

// Prevent re-compilation error in development
const User = mongoose.models.User || mongoose.model('User', UserSchema);

// ── ROUTES ──────────────────────────────────────────────────────────────────

// Google Login
router.post('/google', async (req, res) => {
  const { credential } = req.body;
  try {
    const ticket = await client.verifyIdToken({ 
      idToken: credential, 
      audience: process.env.GOOGLE_CLIENT_ID 
    });
    const { email, name, picture } = ticket.getPayload();
    
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ email, name, avatar: picture });
      await user.save();
    }
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, roadmap: user.roadmap } 
    });
  } catch (err) {
    console.error("Google Auth Error:", err);
    res.status(400).json({ msg: "Google verification failed" });
  }
});

// Get current user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) { 
    res.status(500).send("Server Error"); 
  }
});

// Register
router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: "Account already exists" });

    user = new User({ email, name: name || email.split('@')[0] });
    
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    
    await user.save();
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) { 
    res.status(500).json({ msg: "Registration error" }); 
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "No account found with this email" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Incorrect password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { id: user._id, name: user.name, email: user.email, roadmap: user.roadmap } 
    });
  } catch (err) { 
    res.status(500).json({ msg: "Login error" }); 
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const authMiddleware = require('../middleware/authmiddleware');
const { runNLPAnalysis } = require('../nlp/jobFraudNLP');

const User = mongoose.model('User');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const extractJSON = (text) => {
  try {
    const jsonMatch = text.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    return JSON.parse(jsonMatch[0].trim());
  } catch (e) {
    throw new Error('AI Format Error: ' + e.message);
  }
};

// ── DEEP CONSULT ───────────────────────────────────────────────────────────────
router.post('/deep-consult', authMiddleware, async (req, res) => {
  const { profile } = req.body;
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
You are a Senior Career Architect specialized in Indian tech industry placements.
Analyze this student profile:
- Academic Year: ${profile.academicStatus}
- Backlogs: ${profile.backlogs}
- CGPA: ${profile.cgpa || 'Not specified'}
- Current Skills: ${profile.topSkills}
- Projects Built: ${profile.projectDetails}
- Work Style: ${profile.workStyle}
- Dream Company: ${profile.dreamCompany}
- Priority: ${profile.priority}
- Interests: ${profile.interests || 'Not specified'}

Suggest exactly 5 career domains. Return ONLY a JSON Array:
[{
  "domain": "Role Title",
  "matchScore": 85,
  "analysis": "2-3 sentences why this fits and what gap to close",
  "salaryRange": "6-12 LPA",
  "topCompanies": ["Company1", "Company2", "Company3"],
  "requiredSkills": ["Skill1", "Skill2", "Skill3", "Skill4"]
}]
No markdown. Only valid JSON array with exactly 5 items.`;
    const result = await model.generateContent(prompt);
    res.json(extractJSON(result.response.text()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'AI Consult failed.' });
  }
});

// ── GENERATE ROADMAP ───────────────────────────────────────────────────────────
router.post('/generate-roadmap', authMiddleware, async (req, res) => {
  const { domain, currentSkills, profile } = req.body;
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
Create a detailed 6-month career roadmap for: ${domain}
Current Skills: ${currentSkills}
Academic Year: ${profile?.academicStatus || 'Final Year'}

Return ONLY this JSON (no markdown):
{
  "targetDomain": "${domain}",
  "overallReadinessScore": 35,
  "missingSkills": [
    { "skill": "Skill Name", "priority": "Critical", "timeToLearn": "3-4 weeks", "why": "Why this matters" }
  ],
  "roadmap": [
    {
      "month": 1,
      "goal": "Foundation Phase",
      "theme": "Core Concepts",
      "weeklyTasks": ["Week 1: Task with resource", "Week 2: Task", "Week 3: Task", "Week 4: Build project"],
      "action": "Detailed description of what to learn and build this month",
      "resources": [
        { "name": "Resource Name", "url": "https://example.com", "type": "Free", "platform": "YouTube" }
      ],
      "milestone": "Specific deliverable at end of month",
      "isCompleted": false
    }
  ],
  "interviewPrep": {
    "technicalTopics": ["Topic1", "Topic2", "Topic3", "Topic4", "Topic5"],
    "practiceLinks": [
      { "name": "LeetCode", "url": "https://leetcode.com", "focus": "DSA Practice" }
    ]
  },
  "careerInsights": {
    "averageSalary": "8-15 LPA",
    "topHiringCompanies": ["Company1", "Company2", "Company3", "Company4"],
    "jobGrowth": "25% growth expected",
    "keyTechnologies": ["Tech1", "Tech2", "Tech3"]
  }
}
Generate all 6 months with real actionable content and real URLs. Return ONLY the JSON.`;

    const result = await model.generateContent(prompt);
    const roadmapData = extractJSON(result.response.text());

    await User.findByIdAndUpdate(req.user.id, {
      roadmap: {
        targetDomain: roadmapData.targetDomain,
        missingSkills: (roadmapData.missingSkills || []).map(s => s.skill || s),
        missingSkillsDetailed: roadmapData.missingSkills || [],
        roadmapData: roadmapData.roadmap || [],
        interviewPrep: roadmapData.interviewPrep || {},
        careerInsights: roadmapData.careerInsights || {},
        overallReadinessScore: roadmapData.overallReadinessScore || 30
      }
    });
    res.json(roadmapData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'AI Roadmap Error: ' + err.message });
  }
});

// ── MARK MONTH COMPLETE ────────────────────────────────────────────────────────
router.post('/complete-month', authMiddleware, async (req, res) => {
  const { monthIndex, isCompleted } = req.body;
  try {
    const user = await User.findById(req.user.id);
    if (!user.roadmap?.roadmapData) return res.status(400).json({ msg: 'No roadmap found' });
    user.roadmap.roadmapData[monthIndex].isCompleted = isCompleted;
    user.markModified('roadmap');
    await user.save();
    const total = user.roadmap.roadmapData.length;
    const completed = user.roadmap.roadmapData.filter(m => m.isCompleted).length;
    res.json({ success: true, progress: Math.round((completed / total) * 100), roadmapData: user.roadmap.roadmapData });
  } catch (err) {
    res.status(500).json({ msg: 'Update failed' });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// FAKE JOB DETECTION — NLP + Rule-Based ML + Gemini AI (3-layer pipeline)
// ══════════════════════════════════════════════════════════════════════════════
router.post('/detect-fake-job', authMiddleware, async (req, res) => {
  const { jobText, jobTitle, companyName, salary, contactInfo, jobUrl } = req.body;

  if (!jobText || jobText.trim().length < 20) {
    return res.status(400).json({ msg: 'Please provide a job description of at least 20 characters.' });
  }

  try {
    // ── LAYER 1: Rule-based NLP engine (instant, no API cost) ─────────────────
    const nlpResult = runNLPAnalysis({ jobText, jobTitle, companyName, salary, contactInfo, jobUrl });

    // ── LAYER 2: Gemini AI Reasoning (uses NLP pre-analysis as context) ────────
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `
You are an expert fraud analyst specializing in Indian job market scams.

A rule-based NLP engine has already pre-analyzed this job posting and produced these findings:
NLP Fraud Score: ${nlpResult.nlpScore}/100
NLP Signals:
${Object.entries(nlpResult.signals).map(([k,v]) => `  - ${k}: score=${v.score}/10, flagged=${v.flag}, finding="${v.finding}"`).join('\n')}
NLP Red Flags Found: ${nlpResult.nlpRedFlags.join('; ') || 'None'}
Critical flag (fee detected): ${nlpResult.hasCriticalFlag}

Now perform your OWN independent DEEP analysis of the full job posting details below.
Consider India-specific fraud patterns, 2025 market context, and reasoning the NLP engine cannot do.

JOB DETAILS:
Title: ${jobTitle || 'Not provided'}
Company: ${companyName || 'Not provided'}
Salary: ${salary || 'Not specified'}
Contact: ${contactInfo || 'Not provided'}
URL/Source: ${jobUrl || 'Not provided'}
Full Description:
---
${jobText}
---

Provide your AI reasoning on top of the NLP findings.
Return ONLY this JSON (no markdown, no fences):
{
  "aiVerdict": "REAL",
  "aiScore": 20,
  "aiReasoning": "Your independent 3-4 sentence assessment explaining why this is or isn't fraudulent based on context, India market knowledge, and patterns the NLP engine may have missed",
  "additionalRedFlags": ["Any extra red flags the NLP missed"],
  "additionalGreenFlags": ["Any extra positive signals not captured by NLP"],
  "summary": "Final 2-3 sentence combined summary for the job seeker",
  "advice": "Specific actionable advice for this job seeker",
  "verificationSteps": ["Step 1", "Step 2", "Step 3", "Step 4"]
}
aiScore: your independent 0-100 fraud score (0=definitely real, 100=definite scam).
Return ONLY the JSON.`;

    const aiResult = await model.generateContent(prompt);
    const aiAnalysis = extractJSON(aiResult.response.text());

    // ── LAYER 3: Ensemble — combine NLP score + AI score with weights ─────────
    // NLP is rule-based (good at hard signals like fees, patterns)
    // AI is reasoning-based (good at context, subtlety)
    // Weight: NLP 40% + AI 60% (AI gets more weight for nuance)
    const ensembleFraudScore = Math.round(
      (nlpResult.nlpScore * 0.40) + ((aiAnalysis.aiScore || 50) * 0.60)
    );

    // Critical override: if fee detected, minimum score is 70
    const finalFraudScore = nlpResult.hasCriticalFlag
      ? Math.max(ensembleFraudScore, 72)
      : ensembleFraudScore;

    // Final verdict from ensemble score
    let verdict, confidence;
    if (finalFraudScore <= 25) { verdict = 'REAL'; confidence = finalFraudScore <= 15 ? 'High' : 'Medium'; }
    else if (finalFraudScore <= 60) { verdict = 'SUSPICIOUS'; confidence = 'Medium'; }
    else { verdict = 'FAKE'; confidence = finalFraudScore >= 80 ? 'High' : 'Medium'; }

    // Merge red/green flags from both NLP and AI
    const allRedFlags = [
      ...nlpResult.nlpRedFlags,
      ...(aiAnalysis.additionalRedFlags || [])
    ].filter((f, i, arr) => f && arr.indexOf(f) === i); // deduplicate

    const allGreenFlags = [
      ...nlpResult.nlpGreenFlags,
      ...(aiAnalysis.additionalGreenFlags || [])
    ].filter((f, i, arr) => f && arr.indexOf(f) === i);

    // Build final response
    const response = {
      verdict,
      fraudScore: finalFraudScore,
      confidence,
      nlpScore: nlpResult.nlpScore,
      aiScore: aiAnalysis.aiScore || 50,
      ensembleScore: ensembleFraudScore,
      signals: nlpResult.signals,
      aiReasoning: aiAnalysis.aiReasoning || '',
      redFlags: allRedFlags,
      greenFlags: allGreenFlags,
      summary: aiAnalysis.summary || '',
      advice: aiAnalysis.advice || '',
      verificationSteps: aiAnalysis.verificationSteps || [],
      analysisMethod: 'NLP Rule Engine + Gemini AI Ensemble',
    };

    // Save detection to DB for history
    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        jobDetections: {
          $each: [{
            jobTitle: jobTitle || 'Unknown',
            companyName: companyName || 'Unknown',
            verdict,
            fraudScore: finalFraudScore,
            detectedAt: new Date()
          }],
          $slice: -20 // Keep last 20 detections
        }
      }
    });

    res.json(response);
  } catch (err) {
    console.error('Detection Error:', err);
    res.status(500).json({ msg: 'Detection failed: ' + err.message });
  }
});

// ── PUBLIC endpoint for browser extension (no auth — uses API key header) ─────
router.post('/detect-fake-job/public', async (req, res) => {
  const apiKey = req.headers['x-extension-key'];
  if (!apiKey || apiKey !== process.env.EXTENSION_API_KEY) {
    return res.status(401).json({ msg: 'Invalid extension API key' });
  }

  const { jobText, jobTitle, companyName, salary, contactInfo, jobUrl, source } = req.body;

  if (!jobText || jobText.trim().length < 20) {
    return res.status(400).json({ msg: 'Insufficient job text' });
  }

  try {
    // Run NLP only for public endpoint (fast, no AI cost for extension quick-check)
    const nlpResult = runNLPAnalysis({ jobText, jobTitle, companyName, salary, contactInfo, jobUrl });

    let verdict;
    if (nlpResult.nlpScore <= 25) verdict = 'REAL';
    else if (nlpResult.nlpScore <= 60) verdict = 'SUSPICIOUS';
    else verdict = 'FAKE';

    // For high-risk or critical flags, also run AI for extension
    let aiData = null;
    if (nlpResult.nlpScore > 40 || nlpResult.hasCriticalFlag) {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const quickPrompt = `
Quickly assess this job posting from ${source || 'external site'}:
Title: ${jobTitle}, Company: ${companyName}
NLP pre-score: ${nlpResult.nlpScore}/100
Key NLP flags: ${nlpResult.nlpRedFlags.slice(0, 3).join(', ')}
Description (first 500 chars): ${jobText.slice(0, 500)}

Return ONLY: {"aiScore": 60, "oneLineSummary": "Brief verdict explanation"}`;
      try {
        const r = await model.generateContent(quickPrompt);
        aiData = extractJSON(r.response.text());
      } catch (e) { /* fail silently for extension */ }
    }

    const finalScore = aiData
      ? Math.round(nlpResult.nlpScore * 0.4 + aiData.aiScore * 0.6)
      : nlpResult.nlpScore;

    if (finalScore <= 25) verdict = 'REAL';
    else if (finalScore <= 60) verdict = 'SUSPICIOUS';
    else verdict = 'FAKE';

    res.json({
      verdict,
      fraudScore: finalScore,
      topRedFlags: nlpResult.nlpRedFlags.slice(0, 3),
      signals: nlpResult.signals,
      source: source || 'external',
      summary: aiData?.oneLineSummary || (verdict === 'REAL' ? 'Appears legitimate' : 'Proceed with caution — suspicious signals detected'),
      hasCriticalFlag: nlpResult.hasCriticalFlag,
    });
  } catch (err) {
    console.error('Extension detection error:', err);
    res.status(500).json({ msg: 'Detection failed' });
  }
});

// ── SKILL GAP ANALYSIS ────────────────────────────────────────────────────────
router.post('/skill-gap', authMiddleware, async (req, res) => {
  const { targetDomain, currentSkills } = req.body;
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
Skill gap analysis for: ${targetDomain}
Current skills: ${currentSkills}

Return ONLY this JSON:
{
  "readinessScore": 45,
  "readinessLabel": "Developing",
  "hasSkills": ["relevant skill they have"],
  "missingSkills": [
    { "skill": "Skill", "priority": "Critical", "timeToLearn": "3 weeks", "resources": ["resource1"] }
  ],
  "timeToReady": "4 months",
  "topCourseToStart": { "name": "Course", "platform": "Platform", "url": "https://...", "isFree": true, "duration": "20 hours" },
  "encouragement": "Motivating personalized sentence"
}`;
    const result = await model.generateContent(prompt);
    res.json(extractJSON(result.response.text()));
  } catch (err) {
    res.status(500).json({ msg: 'Skill gap analysis failed' });
  }
});

// ── INTERVIEW QUESTIONS ────────────────────────────────────────────────────────
router.post('/interview-questions', authMiddleware, async (req, res) => {
  const { domain, difficulty } = req.body;
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `
Generate 10 real ${difficulty || 'mixed'} difficulty technical interview questions for ${domain} at top Indian companies.
Return ONLY a JSON array:
[{
  "id": 1,
  "question": "The actual question text",
  "category": "DSA",
  "difficulty": "Medium",
  "hint": "Brief hint",
  "answer": "Detailed model answer",
  "followUp": "Follow-up question",
  "askedBy": ["Company1", "Company2"]
}]
Return ONLY the JSON array. No markdown.`;
    const result = await model.generateContent(prompt);
    res.json(extractJSON(result.response.text()));
  } catch (err) {
    res.status(500).json({ msg: 'Failed to generate questions' });
  }
});

module.exports = router;

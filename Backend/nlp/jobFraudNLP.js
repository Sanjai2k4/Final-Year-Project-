/**
 * SmartCareer NLP Engine
 * Rule-based signal extraction + heuristic scoring
 * Used BEFORE sending to Gemini AI — pre-computes hard signals so AI focuses on reasoning
 */

// ── SIGNAL 1: Linguistic Manipulation Patterns ────────────────────────────────
const URGENCY_PATTERNS = [
  /urgent(ly)?/i, /immediate(ly)?/i, /limited seats?/i, /act now/i,
  /don'?t miss/i, /last chance/i, /hurry/i, /apply (now|today|asap)/i,
  /offer expires?/i, /closing soon/i, /first come/i, /only \d+ (spots?|seats?|positions?)/i
];

const MANIPULATION_PATTERNS = [
  /guaranteed (job|placement|income|salary)/i, /100%\s*(placement|job|guarantee)/i,
  /no experience (needed|required)/i, /earn from home/i, /work from home.*₹/i,
  /passive income/i, /financial freedom/i, /be your own boss/i,
  /unlimited earning/i, /exciting opportunity/i, /dream job/i,
  /life[- ]?changing/i, /\bMLM\b/i, /network marketing/i
];

const ALL_CAPS_PATTERN = /\b[A-Z]{4,}\b/g;

function analyzeLinguistic(text) {
  const flags = [];
  let score = 0;

  const urgencyFound = URGENCY_PATTERNS.filter(p => p.test(text));
  if (urgencyFound.length >= 2) { score += 3; flags.push(`${urgencyFound.length} urgency phrases detected`); }
  else if (urgencyFound.length === 1) { score += 1; }

  const manipFound = MANIPULATION_PATTERNS.filter(p => p.test(text));
  if (manipFound.length >= 2) { score += 4; flags.push(`Manipulative language: ${manipFound.length} patterns`); }
  else if (manipFound.length === 1) { score += 2; flags.push('Suspicious phrasing detected'); }

  const capsWords = (text.match(ALL_CAPS_PATTERN) || []);
  if (capsWords.length > 5) { score += 2; flags.push(`Excessive CAPS: ${capsWords.length} instances`); }

  const exclamations = (text.match(/!/g) || []).length;
  if (exclamations > 4) { score += 1; flags.push(`${exclamations} exclamation marks`); }

  return { score: Math.min(score, 10), flags, detail: flags.join('; ') || 'Normal language patterns' };
}

// ── SIGNAL 2: Salary Anomaly Detection ───────────────────────────────────────
// India 2025 salary benchmarks (LPA = Lakhs Per Annum, monthly = LPA*100000/12)
const SALARY_BENCHMARKS = {
  fresher: { min: 2.5, max: 12 },       // 2.5-12 LPA realistic for freshers
  software: { min: 3, max: 25 },
  data: { min: 4, max: 20 },
  management: { min: 5, max: 30 },
  sales: { min: 2, max: 15 },
  support: { min: 1.8, max: 6 },
};

const MONTHLY_INSANE_HIGH = 200000;   // ₹2L/month for fresher = suspicious
const MONTHLY_INSANE_LOW  = 3000;     // ₹3k/month = exploitation
const VAGUE_SALARY = ['attractive', 'competitive', 'negotiable', 'best', 'lucrative', 'handsome'];

function analyzeSalary(salary, title = '') {
  const flags = [];
  let score = 0;

  if (!salary || salary.trim() === '') {
    return { score: 3, flags: ['No salary disclosed'], detail: 'Salary not mentioned — transparency concern' };
  }

  const salaryLower = salary.toLowerCase();
  const isVague = VAGUE_SALARY.some(v => salaryLower.includes(v));
  if (isVague) { score += 2; flags.push('Vague salary description'); }

  // Extract numbers from salary string
  const numbers = salary.match(/[\d,]+/g)?.map(n => parseInt(n.replace(/,/g, ''))) || [];
  if (numbers.length > 0) {
    const maxNum = Math.max(...numbers);

    // If monthly figure
    if (/month|pm|per month/i.test(salary)) {
      if (maxNum > MONTHLY_INSANE_HIGH) { score += 5; flags.push(`Unrealistically high: ₹${maxNum.toLocaleString()}/month`); }
      if (maxNum < MONTHLY_INSANE_LOW) { score += 4; flags.push(`Exploitatively low: ₹${maxNum.toLocaleString()}/month`); }
    }
    // If annual LPA
    if (/lpa|lakh|lac|annum|annual|yearly|per year/i.test(salary)) {
      if (maxNum > 80) { score += 5; flags.push(`Implausibly high for fresher: ${maxNum} LPA`); }
    }
    // Raw number > 5 digits = likely monthly rupees
    if (maxNum > 500000 && !/year|annual|lpa/i.test(salary)) {
      score += 3; flags.push('Suspiciously high monthly figure');
    }
  }

  return { score: Math.min(score, 10), flags, detail: flags.join('; ') || 'Salary appears within normal range' };
}

// ── SIGNAL 3: Fee Request Detection (DEFINITIVE red flag) ─────────────────────
const FEE_PATTERNS = [
  /registration fee/i, /processing fee/i, /training fee/i, /security deposit/i,
  /refundable deposit/i, /pay.*to (apply|join|start)/i, /₹\s*\d+.*fee/i,
  /fee.*₹/i, /pay.*₹/i, /investment required/i, /initial investment/i,
  /charge.*for (kit|uniform|training|id|badge)/i, /kit charge/i,
  /upfront (payment|fee|cost)/i, /advance payment/i, /courier charge/i,
  /material (fee|cost|charge)/i
];

function analyzeFeeRequest(text) {
  const found = FEE_PATTERNS.filter(p => p.test(text));
  if (found.length >= 2) return { score: 10, flags: ['MULTIPLE fee requests — definitive scam signal'], isCritical: true, detail: `${found.length} fee-related patterns found — NO legitimate employer charges candidates` };
  if (found.length === 1) return { score: 8, flags: ['Fee request detected'], isCritical: true, detail: 'Payment requested from candidate — strong scam indicator' };
  return { score: 0, flags: [], isCritical: false, detail: 'No fee requests detected' };
}

// ── SIGNAL 4: Requirement Paradox ─────────────────────────────────────────────
function analyzeRequirements(text) {
  const flags = [];
  let score = 0;

  // Fresher + high exp requirement
  if (/fresher/i.test(text) && /\d+\+?\s*year/i.test(text)) {
    const years = text.match(/(\d+)\+?\s*year/i);
    if (years && parseInt(years[1]) > 2) { score += 5; flags.push(`Contradiction: freshers required with ${years[1]}+ years experience`); }
  }

  // Any experience + 0 years OR "no experience"
  if (/no experience|0 years? experience|experience not required/i.test(text) && /senior|lead|manager|architect/i.test(text)) {
    score += 4; flags.push('Senior role with no experience required — paradox');
  }

  // Too many requirements for entry level
  const reqCount = (text.match(/knowledge of|proficient in|experience (in|with)|must know|required skills?:/gi) || []).length;
  if (reqCount > 10) { score += 2; flags.push(`Unrealistic requirement count: ${reqCount} skills listed`); }

  // Age discrimination (illegal in India but common in fake posts)
  if (/age (limit|between|below|above).*\d+/i.test(text)) { score += 1; flags.push('Age-based requirement (potentially illegal)'); }

  return { score: Math.min(score, 10), flags, detail: flags.join('; ') || 'Requirements appear consistent' };
}

// ── SIGNAL 5: URL & Domain Legitimacy ─────────────────────────────────────────
const SUSPICIOUS_URL_PATTERNS = [
  /wa\.me\//i, /bit\.ly\//i, /tinyurl\./i, /t\.me\//i,
  /\.xyz\b/i, /\.top\b/i, /\.info\b/i, /\.click\b/i, /\.link\b/i,
  /free\.fr/i, /weebly\.com/i, /wix\.com.*job/i,
  /google\.com\/forms/i, /docs\.google\.com\/forms/i,
  /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/, // Raw IP address
];

const LEGITIMATE_DOMAINS = [
  'linkedin.com', 'naukri.com', 'indeed.com', 'glassdoor.com', 'monster.com',
  'shine.com', 'timesjobs.com', 'foundit.in', 'instahyre.com', 'hirist.com',
  'wellfound.com', 'internshala.com', 'freshersworld.com', 'placementindia.com',
];

function analyzeURL(url, contactInfo = '') {
  const flags = [];
  let score = 0;
  const combined = `${url || ''} ${contactInfo || ''}`;

  // WhatsApp-only contact
  if (/wa\.me\/|whatsapp/i.test(combined) && !/email|gmail|yahoo|company|official/i.test(combined)) {
    score += 4; flags.push('WhatsApp-only contact — no official channel');
  }

  // Personal Gmail / Yahoo for hiring
  if (/@gmail\.com|@yahoo\.com|@hotmail\.com/i.test(combined)) {
    score += 3; flags.push('Personal email used for corporate hiring');
  }

  // Suspicious URL patterns
  const suspiciousFound = SUSPICIOUS_URL_PATTERNS.filter(p => p.test(combined));
  if (suspiciousFound.length > 0) {
    score += suspiciousFound.length * 2; flags.push(`Suspicious URL pattern: ${suspiciousFound.length} flags`);
  }

  // Check if on legitimate platform
  const isLegitPlatform = LEGITIMATE_DOMAINS.some(d => combined.includes(d));
  if (isLegitPlatform && score === 0) score = Math.max(0, score - 2);

  // No URL at all
  if (!url || url.trim() === '') { score += 1; flags.push('No source URL provided'); }

  return { score: Math.min(score, 10), flags, detail: flags.join('; ') || 'URL/contact appears legitimate' };
}

// ── SIGNAL 6: Description Quality ────────────────────────────────────────────
function analyzeDescriptionQuality(text) {
  const flags = [];
  let score = 0;

  // Too short
  if (text.length < 100) { score += 5; flags.push('Extremely brief description (< 100 chars)'); }
  else if (text.length < 300) { score += 3; flags.push('Very short job description'); }

  // No specific responsibilities
  if (!/responsibilit|duties|you will|you'll|your role|key tasks|what you'll do/i.test(text)) {
    score += 2; flags.push('No specific responsibilities listed');
  }

  // No company info
  if (!/about (us|company|organization|our team)|who we are|company overview/i.test(text)) {
    score += 1; flags.push('No company background provided');
  }

  // Copy-paste filler
  if (/copy.{0,20}paste|lorem ipsum/i.test(text)) { score += 4; flags.push('Filler/placeholder text detected'); }

  // Specific positive signals
  const specificity = (text.match(/\b(React|Python|Java|SQL|AWS|Node|Angular|Django|Docker|Kubernetes|TypeScript|MongoDB|PostgreSQL|Figma|Jira)\b/gi) || []).length;
  if (specificity >= 3) score = Math.max(0, score - 1); // Bonus for technical specificity

  return { score: Math.min(score, 10), flags, detail: flags.join('; ') || 'Description is detailed and professional' };
}

// ── SIGNAL 7: Contact Channel Analysis ───────────────────────────────────────
function analyzeContactChannel(contactInfo = '', text = '') {
  const combined = `${contactInfo} ${text}`;
  const flags = [];
  let score = 0;

  if (!contactInfo || contactInfo.trim() === '') {
    score += 2; flags.push('No contact information provided');
  }

  // Only WhatsApp
  if (/whatsapp|wa\.me/i.test(combined) && !/@[a-z0-9.-]+\.[a-z]{2,}/i.test(combined)) {
    score += 4; flags.push('WhatsApp-only contact for corporate job');
  }

  // Personal numbers as primary contact
  if (/call|contact.*\d{10}|mobile.*\d{10}/i.test(combined) && !/@/i.test(combined)) {
    score += 2; flags.push('Mobile number as only contact');
  }

  // Legitimate corporate email
  const emailMatch = combined.match(/@([a-z0-9.-]+\.[a-z]{2,})/i);
  if (emailMatch) {
    const domain = emailMatch[1].toLowerCase();
    const isPersonal = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'rediffmail.com'].includes(domain);
    if (isPersonal) { score += 3; flags.push(`Personal email domain: ${domain}`); }
    else { score = Math.max(0, score - 1); } // Bonus for corporate email
  }

  return { score: Math.min(score, 10), flags, detail: flags.join('; ') || 'Contact channels appear professional' };
}

// ── SIGNAL 8: Company Trust Score ────────────────────────────────────────────
const KNOWN_COMPANIES = [
  'tata', 'infosys', 'wipro', 'hcl', 'cognizant', 'accenture', 'ibm',
  'microsoft', 'google', 'amazon', 'flipkart', 'myntra', 'swiggy', 'zomato',
  'paytm', 'ola', 'byju', 'razorpay', 'freshworks', 'zoho', 'juspay',
  'deloitte', 'pwc', 'ey ', 'kpmg', 'capgemini', 'tech mahindra', 'mphasis',
  'hexaware', 'mindtree', 'l&t technology', 'persistent', 'coforge', 'zensar'
];

function analyzeCompanyTrust(companyName = '', text = '') {
  const flags = [];
  let score = 0;
  const combined = `${companyName} ${text}`.toLowerCase();

  if (!companyName || companyName.trim() === '') {
    score += 4; flags.push('Company name not provided');
    return { score, flags, detail: 'No company identified — cannot verify legitimacy' };
  }

  // Check against known legitimate companies
  const isKnown = KNOWN_COMPANIES.some(c => combined.includes(c));
  if (isKnown) {
    // Even known companies get spoofed — check for typos
    const suspiciousSpellings = /tata_|infosys_|wipro_|microsft|gogle|amazn/i.test(companyName);
    if (suspiciousSpellings) { score += 6; flags.push('Possible impersonation of known company'); }
    else { flags.push('Matches known legitimate company'); score = Math.max(0, score - 1); }
  } else {
    // Unknown company — check for suspicious indicators
    if (/pvt\.?\s*ltd|private limited|inc\.|llp|llc/i.test(companyName)) {
      // Has proper registration suffix — mild positive signal
    } else {
      score += 2; flags.push('Unverified company — no registration suffix');
    }
  }

  // Fake company red flags in description
  if (/newly (started|launched|opened)|just (opened|started)|new company/i.test(text)) {
    score += 1; flags.push('Unestablished company claims');
  }

  return { score: Math.min(score, 10), flags, detail: flags.join('; ') || 'Company appears to have legitimate presence' };
}

// ── MASTER NLP ANALYZER ───────────────────────────────────────────────────────
function runNLPAnalysis(jobData) {
  const { jobText = '', jobTitle = '', companyName = '', salary = '', contactInfo = '', jobUrl = '' } = jobData;
  const fullText = `${jobTitle} ${companyName} ${jobText}`;

  const signals = {
    linguisticManipulation: analyzeLinguistic(fullText),
    salaryAnomaly:          analyzeSalary(salary, jobTitle),
    requirementParadox:     analyzeRequirements(fullText),
    feeRequest:             analyzeFeeRequest(fullText),
    urlLegitimacy:          analyzeURL(jobUrl, contactInfo),
    descriptionQuality:     analyzeDescriptionQuality(jobText),
    contactChannel:         analyzeContactChannel(contactInfo, jobText),
    companyTrust:           analyzeCompanyTrust(companyName, jobText),
  };

  // Weighted composite score
  const WEIGHTS = {
    feeRequest:             3.0,  // Definitive fraud signal
    linguisticManipulation: 1.5,
    salaryAnomaly:          1.5,
    requirementParadox:     1.2,
    urlLegitimacy:          1.2,
    contactChannel:         1.2,
    companyTrust:           1.0,
    descriptionQuality:     0.8,
  };

  let weightedSum = 0, totalWeight = 0;
  for (const [key, weight] of Object.entries(WEIGHTS)) {
    weightedSum += (signals[key].score / 10) * weight;
    totalWeight += weight;
  }
  const normalizedScore = Math.round((weightedSum / totalWeight) * 100);

  // Critical override: fee request alone can push score to FAKE
  const hasCriticalFlag = signals.feeRequest.isCritical;
  const finalScore = hasCriticalFlag ? Math.max(normalizedScore, 70) : normalizedScore;

  // Pre-collect all NLP red/green flags
  const redFlags = Object.values(signals)
    .flatMap(s => s.flags)
    .filter(f => f && f.length > 0);

  const greenFlags = [];
  if (signals.feeRequest.score === 0) greenFlags.push('No fee requests found');
  if (signals.companyTrust.score <= 2) greenFlags.push('Company appears legitimate');
  if (signals.urlLegitimacy.score <= 2) greenFlags.push('Contact channels look professional');
  if (signals.descriptionQuality.score <= 2) greenFlags.push('Job description is detailed');
  if (signals.salaryAnomaly.score <= 1) greenFlags.push('Salary is within market range');

  return {
    nlpScore: finalScore,
    signals: {
      linguisticManipulation: { score: signals.linguisticManipulation.score, finding: signals.linguisticManipulation.detail, flag: signals.linguisticManipulation.score >= 4 },
      salaryAnomaly:          { score: signals.salaryAnomaly.score,          finding: signals.salaryAnomaly.detail,          flag: signals.salaryAnomaly.score >= 4 },
      requirementParadox:     { score: signals.requirementParadox.score,     finding: signals.requirementParadox.detail,     flag: signals.requirementParadox.score >= 4 },
      feeRequest:             { score: signals.feeRequest.score,             finding: signals.feeRequest.detail,             flag: signals.feeRequest.isCritical },
      urlLegitimacy:          { score: signals.urlLegitimacy.score,          finding: signals.urlLegitimacy.detail,          flag: signals.urlLegitimacy.score >= 4 },
      descriptionQuality:     { score: signals.descriptionQuality.score,     finding: signals.descriptionQuality.detail,     flag: signals.descriptionQuality.score >= 4 },
      contactChannel:         { score: signals.contactChannel.score,         finding: signals.contactChannel.detail,         flag: signals.contactChannel.score >= 4 },
      companyTrust:           { score: signals.companyTrust.score,           finding: signals.companyTrust.detail,           flag: signals.companyTrust.score >= 4 },
    },
    nlpRedFlags: redFlags,
    nlpGreenFlags: greenFlags,
    hasCriticalFlag,
  };
}

module.exports = { runNLPAnalysis };

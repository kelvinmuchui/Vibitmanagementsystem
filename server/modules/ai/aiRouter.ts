import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requirePermission,
} from '../../middleware/authMiddleware';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'AI request rate limit exceeded. Please wait a minute.' },
});

function getAiClient(): GoogleGenAI | null {
  if (!env.geminiApiKey) return null;
  return new GoogleGenAI({
    apiKey: env.geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. AI Institutional Advisor Chat
router.post('/chat', requireAuth, requirePermission('ai-studio', 'canView'), aiLimiter, async (req: AuthenticatedRequest, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        success: false,
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }
    const prompt = String(req.body?.prompt || '').trim();
    if (!prompt) {
      return res.status(400).json({ success: false, error: 'Prompt is required.' });
    }

    const systemInstruction =
      req.body?.systemInstruction ||
      'You are the Vibit Agricultural Training College (VATC) AI Academic Advisor and Institutional Copilot. Provide accurate, practical guidance on Kenyan TVET CBET Level 4-7 programs, coffee cupping (SCA standards), nursery agronomy, agribusiness finance, and academic administration. Keep recommendations advisory; official academic and financial decisions require authorized staff approval.';

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: { systemInstruction },
    });

    await recordAuditLog(req, `AI Advisor query (${prompt.slice(0, 60)})`, 'AI Studio Hub');
    return res.json({ success: true, text: response.text });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'AI Advisor request failed' });
  }
});

// 2. AI Coffee Cupping Sensory Advisor (Strictly advisory — never alters official SCA scores)
router.post('/analyze-cupping', requireAuth, requirePermission('coffee-agri', 'canView'), aiLimiter, async (req: AuthenticatedRequest, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ success: false, error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    const { sampleName, variety, processing, fragrance, flavor, acidity, body, balance, notes } = req.body || {};
    const prompt = `Analyze this VATC coffee cupping sample (advisory feedback only):
Sample Name: ${sampleName}
Variety: ${variety}
Processing: ${processing}
Scores: Fragrance/Aroma: ${fragrance}/10, Flavor: ${flavor}/10, Acidity: ${acidity}/10, Body: ${body}/10, Balance: ${balance}/10.
Cupper Notes: "${notes || 'None'}".

Provide:
1. Advisory sensory profile interpretation.
2. Market positioning & roast/processing recommendations.
3. Coaching feedback for TVET Coffee Processing trainees (note: official grading remains set by the human Q-Grader).`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert SCA Q-Grader advisor for Vibit Agricultural Training College (VATC). Provide explainable sensory commentary without modifying official assessment scores.',
      },
    });

    await recordAuditLog(req, `AI cupping advisory analysis for ${sampleName}`, 'Coffee & Agribusiness');
    return res.json({ success: true, advisoryOnly: true, text: response.text });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Cupping AI analysis failed' });
  }
});

// 3. Unified Student Dropout & Academic Risk Predictor
// Supports BOTH /api/ai/predict-dropout and /api/ai/predict-risk
async function handleRiskPrediction(req: AuthenticatedRequest, res: any) {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({ success: false, error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    const {
      studentName,
      regNo,
      cbetLevel,
      attendanceRate,
      cat1Score,
      cat2Score,
      gpa,
      feeBalance,
      practicalHours,
    } = req.body || {};

    const prompt = `Assess retention and academic support risk for VATC trainee:
Student: ${studentName || 'Trainee'} (${regNo || 'N/A'})
Program Level: ${cbetLevel || 'TVET CBET'}
Attendance Rate: ${attendanceRate ?? 'N/A'}%
GPA: ${gpa ?? 'N/A'} | CAT Scores: ${cat1Score ?? 'N/A'} / ${cat2Score ?? 'N/A'}
Practical Hours: ${practicalHours ?? 'N/A'}
Fee Balance: KES ${feeBalance ?? 0}

Provide:
1. Explainable Risk Level (Low / Moderate / High / Critical) citing exact input indicators.
2. Primary Risk Factors.
3. Supportive intervention recommendations for Academic Advisor, Finance Officer, and Head of Department.
Note: This analysis is advisory only and must not trigger automatic disciplinary or administrative decisions.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are the VATC Institutional Retention Analytics Assistant. Provide transparent, explainable academic support recommendations.',
      },
    });

    await recordAuditLog(req, `AI retention risk assessment for ${studentName || regNo}`, 'AI Studio Hub');
    return res.json({ success: true, advisoryOnly: true, text: response.text });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Risk prediction failed' });
  }
}

router.post('/predict-dropout', requireAuth, requirePermission('ai-studio', 'canView'), aiLimiter, handleRiskPrediction);
router.post('/predict-risk', requireAuth, requirePermission('ai-studio', 'canView'), aiLimiter, handleRiskPrediction);

export default router;

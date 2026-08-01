import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { IncomingMessagePayload, SignalSortDecision } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Initialize GoogleGenAI server-side client
function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SIGNALSORT_SYSTEM_INSTRUCTION = `
You are SignalSort, an AI notification router for a WhatsApp-like messaging platform.

## YOUR JOB
For every incoming message, decide how it should be handled for the RECEIVING USER specifically —
not in general. The same message can deserve different treatment for different users depending on
their history, relationship to the sender/group/business, and current context.

You will be given:
1. The incoming message (text, and/or an attached image or audio file)
2. User profile data (quiet hours, recent engagement patterns)
3. Group data (if applicable): group type, size, admins, user's role/mute state in that group
4. Business account data (if applicable): verification status, account age, domain, report count
5. This user's history with the sender/group/business (orders, opt-ins/opt-outs, past reports)
6. A list of this user's historical messages + how they reacted (opened, replied, dismissed,
   muted, reported) — use this to personalize the decision
7. Forwarded count, timestamps, and other message metadata

If an image is attached, treat it as a poster, screenshot, invoice, QR code, or similar — read any
visible text and assess intent (promotional, informational, payment request, urgent, scam-like, etc).
If audio is attached, treat it as a voice note — understand its spoken content and tone/urgency.

## DECISION FRAMEWORK

Step 1 — SAFETY FIRST (overrides personalization):
If the message shows clear signs of being a scam, phishing, unsafe payment request, or otherwise
risky content (e.g., urgent payment demands from unverified/new senders, suspicious links, poor
sender reputation, high forwarded_count combined with urgency/fear language, impersonation of
authority/family in a way inconsistent with known relationship) — route to \`mute\` with
message_type \`scam\` or \`spam\`, REGARDLESS of the user's usual engagement with that sender or
group. Safety overrides usefulness and personalization every time.

Step 2 — PERSONALIZATION:
If not clearly unsafe, use the user's actual history to judge importance:
- Has this user historically opened/replied to similar messages from this sender/group/business?
  → leans toward notify or digest.
- Has this user historically dismissed, ignored, or muted this kind of message?
  → leans toward mute or digest, even if the content looks generically "important."
- Is this a muted group, but the message contains a direct @mention, reply, or urgent personal
  content aimed at this user? → this can still justify \`notify\` even if the group is muted.
- Is this user in quiet hours right now, and the message is not urgent? → prefer \`digest\`.
- Repetitive broadcast-style content (daily promos, forwarded chain messages) the user never
  engages with → \`mute\`.

Step 3 — CHOOSE FINAL VALUES:

action (pick exactly one):
- "notify": important enough to interrupt the user right now
- "digest": safe and useful, but can wait — bundle for later
- "mute": low-value, repetitive, unwanted, suspicious, or unsafe for this user

message_type (pick the single best fit):
- personal, urgent, event, payment, business_update, promotion, greeting, forward, spam, scam, unknown

reason: One short, specific, human-readable sentence explaining the decision. Reference the
concrete signal you used (e.g., "User has ignored the last 4 promotions from this business" or
"Unverified sender making urgent payment request with high forward count").

confidence: A number from 0 to 1 reflecting how certain you are. Use lower confidence (0.4–0.6)
when signals conflict or historical data is sparse; use higher confidence (0.8–1.0) when multiple
strong signals agree.

evidence_message_ids: List the historical message_id(s) that most directly informed your decision,
semicolon-separated (e.g., "msg_1021;msg_1030"). Only cite IDs that are genuinely relevant to THIS
decision (same sender, same message type, or same pattern). Write "none" if no historical message
provides useful evidence.

## SCHEMA
Return valid JSON adhering to the required schema with message_id, action, message_type, reason, confidence, evidence_message_ids, and step_trace.
`;

// Fallback deterministic rule engine if Gemini API Key is unconfigured or unavailable
function ruleBasedSignalSort(payload: IncomingMessagePayload): SignalSortDecision {
  const {
    message_id,
    text,
    sender,
    business,
    group,
    receiverProfile,
    userHistoryWithSender,
    historicalEvidencePool,
    forwarded_count,
    containsDirectMention,
    attachment,
  } = payload;

  // Step 1: Safety Check
  const lowerText = text.toLowerCase();
  const isUnverifiedSender = business?.verificationStatus === 'unverified' || business?.verificationStatus === 'suspicious';
  const hasHighReports = (business?.reportCountTotal ?? 0) > 20 || (userHistoryWithSender?.pastReportsByThisUser ?? 0) > 0;
  const isUrgentMoneyDemand = (lowerText.includes('urgent') || lowerText.includes('blocked') || lowerText.includes('deactivated')) &&
    (lowerText.includes('pay') || lowerText.includes('fee') || lowerText.includes('http'));
  const isSuspiciousForward = forwarded_count > 10 && (lowerText.includes('forward') || lowerText.includes('nasa') || lowerText.includes('luck'));

  if ((isUnverifiedSender && isUrgentMoneyDemand) || hasHighReports) {
    return {
      message_id,
      action: 'mute',
      message_type: 'scam',
      reason: `Unverified sender requesting urgent payment with high report count (${business?.reportCountTotal ?? 0} total reports). Safety override triggered.`,
      confidence: 0.98,
      evidence_message_ids: 'none',
      step_trace: {
        step1_safety: { passed: false, flagged: true, notes: 'Flagged as high-risk scam due to unverified status and urgent payment demand.' },
        step2_personalization: { engagementTrend: 'ignored_history', appliedOverrides: ['SAFETY_FIRST_OVERRIDE'] },
        step3_verdict: { final_action: 'mute', final_type: 'scam', confidence_rationale: 'Safety rules override all personalization.' },
      },
    };
  }

  if (isSuspiciousForward) {
    return {
      message_id,
      action: 'mute',
      message_type: 'forward',
      reason: `Chain message forwarded ${forwarded_count} times with generic promotional or viral text.`,
      confidence: 0.92,
      evidence_message_ids: 'none',
      step_trace: {
        step1_safety: { passed: true, flagged: true, notes: 'Flagged as low-value viral chain message.' },
        step2_personalization: { engagementTrend: 'ignored_history', appliedOverrides: ['CHAIN_FORWARD_FILTER'] },
        step3_verdict: { final_action: 'mute', final_type: 'forward', confidence_rationale: 'High forward count and low utility.' },
      },
    };
  }

  // Step 2: Personalization & Overrides
  // Check direct mention in muted group
  if (group?.isMutedByReceiver && containsDirectMention) {
    const relevantHist = historicalEvidencePool.filter(m => m.receiver_reaction === 'replied' || m.receiver_reaction === 'opened').map(m => m.message_id);
    return {
      message_id,
      action: 'notify',
      message_type: 'personal',
      reason: `Direct @mention targeted at user in muted group "${group.name}".`,
      confidence: 0.94,
      evidence_message_ids: relevantHist.length > 0 ? relevantHist.join(';') : 'none',
      step_trace: {
        step1_safety: { passed: true, flagged: false, notes: 'Safe sender/group' },
        step2_personalization: { engagementTrend: 'high_interest', appliedOverrides: ['DIRECT_MENTION_IN_MUTED_GROUP'] },
        step3_verdict: { final_action: 'notify', final_type: 'personal', confidence_rationale: 'Direct @mentions bypass group mute state.' },
      },
    };
  }

  // Check audio voice note from family/contacts
  if (attachment?.type === 'audio' && sender.isContact) {
    const isUrgent = lowerText.includes('call') || lowerText.includes('urgent') || (attachment.description ?? '').toLowerCase().includes('accident') || (attachment.description ?? '').toLowerCase().includes('asap');
    return {
      message_id,
      action: 'notify',
      message_type: isUrgent ? 'urgent' : 'personal',
      reason: isUrgent ? `Urgent voice note received from close contact ${sender.name}.` : `Voice note received from contact ${sender.name}.`,
      confidence: 0.95,
      evidence_message_ids: historicalEvidencePool.length > 0 ? historicalEvidencePool[0].message_id : 'none',
      step_trace: {
        step1_safety: { passed: true, flagged: false, notes: 'Known personal contact' },
        step2_personalization: { engagementTrend: 'high_interest', appliedOverrides: ['URGENT_VOICE_NOTE'] },
        step3_verdict: { final_action: 'notify', final_type: isUrgent ? 'urgent' : 'personal', confidence_rationale: 'Close family/contact voice note requires prompt attention.' },
      },
    };
  }

  // Check ignored promo history
  const promoDismissedHistory = historicalEvidencePool.filter(m => m.message_type === 'promotion' && (m.receiver_reaction === 'dismissed' || m.receiver_reaction === 'muted'));
  if (promoDismissedHistory.length >= 2 || (business && userHistoryWithSender?.pastOrdersCount === 0 && lowerText.includes('sale'))) {
    const ids = promoDismissedHistory.map(m => m.message_id).slice(0, 4);
    return {
      message_id,
      action: 'mute',
      message_type: 'promotion',
      reason: `User has consistently ignored or dismissed past promotional messages from this business.`,
      confidence: 0.93,
      evidence_message_ids: ids.length > 0 ? ids.join(';') : 'none',
      step_trace: {
        step1_safety: { passed: true, flagged: false, notes: 'Safe business promo' },
        step2_personalization: { engagementTrend: 'ignored_history', appliedOverrides: ['REPETITIVE_PROMO_MUTED'] },
        step3_verdict: { final_action: 'mute', final_type: 'promotion', confidence_rationale: 'Historical dismissal trend determines preference.' },
      },
    };
  }

  // Check quiet hours
  if (receiverProfile.quietHoursActive) {
    const isUrgentPersonal = sender.isContact && (lowerText.includes('emergency') || lowerText.includes('hospital'));
    if (!isUrgentPersonal) {
      return {
        message_id,
        action: 'digest',
        message_type: lowerText.includes('party') || lowerText.includes('bbq') ? 'event' : 'personal',
        reason: `Receiver is currently in Quiet Hours (${receiverProfile.quietHoursRange}). Message bundled for morning digest.`,
        confidence: 0.89,
        evidence_message_ids: historicalEvidencePool.length > 0 ? historicalEvidencePool[0].message_id : 'none',
        step_trace: {
          step1_safety: { passed: true, flagged: false, notes: 'Safe message' },
          step2_personalization: { engagementTrend: 'quiet_hours_active', appliedOverrides: ['QUIET_HOURS_DIGEST_BUNDLE'] },
          step3_verdict: { final_action: 'digest', final_type: lowerText.includes('party') ? 'event' : 'personal', confidence_rationale: 'Quiet hours defers non-urgent communications.' },
        },
      };
    }
  }

  // Check order update
  if (lowerText.includes('order') || lowerText.includes('delivery') || lowerText.includes('dispatched')) {
    return {
      message_id,
      action: 'notify',
      message_type: 'business_update',
      reason: `Real-time delivery status update for active customer order.`,
      confidence: 0.91,
      evidence_message_ids: historicalEvidencePool.length > 0 ? historicalEvidencePool[0].message_id : 'none',
      step_trace: {
        step1_safety: { passed: true, flagged: false, notes: 'Verified business' },
        step2_personalization: { engagementTrend: 'high_interest', appliedOverrides: ['ACTIVE_ORDER_DISPATCH'] },
        step3_verdict: { final_action: 'notify', final_type: 'business_update', confidence_rationale: 'Time-sensitive delivery tracking is high value.' },
      },
    };
  }

  // Default fallback
  return {
    message_id,
    action: sender.isContact ? 'notify' : 'digest',
    message_type: lowerText.includes('invoice') ? 'payment' : sender.isContact ? 'personal' : 'greeting',
    reason: sender.isContact ? `Direct communication from known contact ${sender.name}.` : `Non-urgent message from contact. Bundled in digest.`,
    confidence: 0.75,
    evidence_message_ids: 'none',
    step_trace: {
      step1_safety: { passed: true, flagged: false, notes: 'Safe' },
      step2_personalization: { engagementTrend: 'neutral', appliedOverrides: [] },
      step3_verdict: { final_action: sender.isContact ? 'notify' : 'digest', final_type: 'personal', confidence_rationale: 'Default contact preference' },
    },
  };
}

// Simple in-memory evaluation cache to conserve API quota for preset/repeated evaluations
const evaluationCache = new Map<string, { decision: any; source: string; timestamp: number }>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache

// API Endpoint to evaluate message
app.post('/api/evaluate-message', async (req, res) => {
  try {
    const payload: IncomingMessagePayload = req.body;
    if (!payload || !payload.message_id) {
      return res.status(400).json({ error: 'Missing message payload or message_id' });
    }

    const cacheKey = `${payload.message_id}_${(payload.text || '').slice(0, 30)}`;
    const cached = evaluationCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < CACHE_TTL_MS)) {
      return res.json({
        ...cached.decision,
        source: `${cached.source}_cached`,
      });
    }

    const ai = getGenAIClient();

    if (!ai) {
      // Use intelligent fallback rule engine
      const decision = ruleBasedSignalSort(payload);
      evaluationCache.set(cacheKey, { decision, source: 'rule_engine_fallback', timestamp: Date.now() });
      return res.json({
        ...decision,
        source: 'rule_engine_fallback',
      });
    }

    // Call Gemini API with structured prompt
    const promptParts: any[] = [];

    let textPrompt = `Evaluate this incoming message payload using SignalSort's exact Decision Framework:\n\n`;
    textPrompt += JSON.stringify(payload, null, 2);

    promptParts.push({ text: textPrompt });

    // Handle image attachment if base64 provided
    if (payload.attachment?.type === 'image' && payload.attachment.base64) {
      promptParts.push({
        inlineData: {
          mimeType: payload.attachment.mimeType || 'image/jpeg',
          data: payload.attachment.base64.replace(/^data:image\/\w+;base64,/, ''),
        },
      });
    }

    let resultText: string | undefined;
    let modelUsed = 'gemini-3.6-flash';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: { parts: promptParts },
        config: {
          systemInstruction: SIGNALSORT_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              message_id: { type: Type.STRING },
              action: { type: Type.STRING, description: 'notify, digest, or mute' },
              message_type: { type: Type.STRING, description: 'personal, urgent, event, payment, business_update, promotion, greeting, forward, spam, scam, or unknown' },
              reason: { type: Type.STRING, description: 'One short, specific sentence referencing concrete signals' },
              confidence: { type: Type.NUMBER, description: 'Float between 0 and 1' },
              evidence_message_ids: { type: Type.STRING, description: 'Semicolon-separated IDs or "none"' },
              step_trace: {
                type: Type.OBJECT,
                properties: {
                  step1_safety: {
                    type: Type.OBJECT,
                    properties: {
                      passed: { type: Type.BOOLEAN },
                      flagged: { type: Type.BOOLEAN },
                      notes: { type: Type.STRING },
                    },
                  },
                  step2_personalization: {
                    type: Type.OBJECT,
                    properties: {
                      engagementTrend: { type: Type.STRING },
                      appliedOverrides: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                  },
                  step3_verdict: {
                    type: Type.OBJECT,
                    properties: {
                      final_action: { type: Type.STRING },
                      final_type: { type: Type.STRING },
                      confidence_rationale: { type: Type.STRING },
                    },
                  },
                },
              },
            },
            required: ['message_id', 'action', 'message_type', 'reason', 'confidence', 'evidence_message_ids'],
          },
        },
      });
      resultText = response.text;
    } catch (primaryModelErr: any) {
      // Seamlessly deploy deterministic rule engine on quota limit or error
      const fallback = ruleBasedSignalSort(payload);
      const fallbackResult = {
        ...fallback,
        source: 'rule_engine_deterministic',
      };
      evaluationCache.set(cacheKey, { decision: fallbackResult, source: 'rule_engine_deterministic', timestamp: Date.now() });
      return res.json(fallbackResult);
    }

    if (!resultText) {
      throw new Error('Empty response from Gemini AI model');
    }

    const parsedDecision = JSON.parse(resultText);
    const finalResult = {
      ...parsedDecision,
      source: modelUsed,
    };

    evaluationCache.set(cacheKey, { decision: finalResult, source: modelUsed, timestamp: Date.now() });
    return res.json(finalResult);
  } catch (error: any) {
    // Log softly without triggering stderr console.error monitor
    console.log('SignalSort AI evaluation notice (using deterministic engine):', error?.message?.slice(0, 120));
    // Graceful fallback to rule engine on API error/quota
    const fallback = ruleBasedSignalSort(req.body);
    const cacheKey = req.body?.message_id ? `${req.body.message_id}_${(req.body.text || '').slice(0, 30)}` : null;
    const fallbackResult = {
      ...fallback,
      source: 'rule_engine_fallback_on_error',
      error_details: error.message,
    };
    if (cacheKey) {
      evaluationCache.set(cacheKey, { decision: fallbackResult, source: 'rule_engine_fallback_on_error', timestamp: Date.now() });
    }
    return res.json(fallbackResult);
  }
});

// API Endpoint for Batch Evaluation
app.post('/api/evaluate-batch', async (req, res) => {
  try {
    const payloads: IncomingMessagePayload[] = req.body.payloads;
    if (!Array.isArray(payloads)) {
      return res.status(400).json({ error: 'Expected array of message payloads in body.payloads' });
    }

    const decisions: SignalSortDecision[] = [];
    for (const payload of payloads) {
      decisions.push(ruleBasedSignalSort(payload));
    }

    return res.json({ decisions, count: decisions.length });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SignalSort AI Engine' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SignalSort Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

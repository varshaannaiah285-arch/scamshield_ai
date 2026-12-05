import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI, Type, type Schema } from '@google/genai';
import { buildFinalAssessment } from '../src/engine/decisionPolicy.js';
import {
  buildGeminiPrompt,
  parseAndValidateGeminiOutput,
  validateMessageInput,
} from '../src/engine/geminiSchema.js';
import { runDeterministicAnalysis } from '../src/engine/ruleEngine.js';
import type { AnalyzeApiResponse } from '../src/engine/types.js';

export interface GeminiGenerator {
  generateJson(params: {
    apiKey: string;
    model: string;
    prompt: string;
    timeoutMs: number;
  }): Promise<string>;
}

export interface AnalyzeHandlerDeps {
  gemini?: GeminiGenerator;
  now?: () => number;
  getEnv?: () => {
    apiKey: string | undefined;
    model: string;
    rateLimitMax: number;
    rateLimitWindowMs: number;
  };
  rateLimitStore?: Map<string, number[]>;
}

const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    classification: {
      type: Type.STRING,
      enum: ['likely_scam', 'suspicious', 'uncertain', 'likely_legitimate'],
    },
    risk_level: {
      type: Type.STRING,
      enum: ['critical', 'high', 'medium', 'low', 'unknown'],
    },
    summary: { type: Type.STRING },
    risk_score: { type: Type.NUMBER },
    risk_score_label: { type: Type.STRING },
    detected_indicators: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    suspicious_phrases: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    possible_scam_type: { type: Type.STRING },
    reasoning: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    recommended_actions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    limitations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'classification',
    'risk_level',
    'summary',
    'risk_score',
    'risk_score_label',
    'detected_indicators',
    'suspicious_phrases',
    'possible_scam_type',
    'reasoning',
    'recommended_actions',
    'limitations',
  ],
};

const defaultGeminiGenerator: GeminiGenerator = {
  async generateJson({ apiKey, model, prompt, timeoutMs }) {
    const ai = new GoogleGenAI({ apiKey });

    const callOnce = async (): Promise<string> => {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), timeoutMs);
      });

      const generatePromise = ai.models
        .generateContent({
          model,
          contents: prompt,
          config: {
            temperature: 0.15,
            responseMimeType: 'application/json',
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        })
        .then((res) => res.text ?? '');

      return Promise.race([generatePromise, timeoutPromise]);
    };

    // Controlled single retry only on transient rate-limit / unavailable / timeout errors
    try {
      return await callOnce();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('GEMINI_TIMEOUT') ||
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('UNAVAILABLE');
      if (!isTransient) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
      return callOnce();
    }
  },
};

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

function isRateLimited(
  store: Map<string, number[]>,
  ip: string,
  nowMs: number,
  maxRequests: number,
  windowMs: number,
): boolean {
  const windowStart = nowMs - windowMs;
  const recent = (store.get(ip) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= maxRequests) {
    store.set(ip, recent);
    return true;
  }
  recent.push(nowMs);
  store.set(ip, recent);
  return false;
}

function defaultGetEnv() {
  const rawMax = Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? '20');
  const rawWindow = Number(process.env.RATE_LIMIT_WINDOW_MS ?? '60000');
  return {
    apiKey: process.env.GEMINI_API_KEY?.trim(),
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
    rateLimitMax: Number.isFinite(rawMax) && rawMax > 0 ? rawMax : 20,
    rateLimitWindowMs: Number.isFinite(rawWindow) && rawWindow > 0 ? rawWindow : 60000,
  };
}

const sharedRateLimitStore = new Map<string, number[]>();

export function createAnalyzeHandler(deps: AnalyzeHandlerDeps = {}) {
  const gemini = deps.gemini ?? defaultGeminiGenerator;
  const now = deps.now ?? (() => Date.now());
  const getEnv = deps.getEnv ?? defaultGetEnv;
  const rateLimitStore = deps.rateLimitStore ?? sharedRateLimitStore;

  return async function handler(
    req: VercelRequest,
    res: VercelResponse,
  ): Promise<void> {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
      res.status(405).json({
        ok: false,
        errorCode: 'INVALID_INPUT',
        message: 'Only POST requests are supported on this endpoint.',
      } satisfies AnalyzeApiResponse);
      return;
    }

    const env = getEnv();
    const clientIp = getClientIp(req);
    if (
      isRateLimited(
        rateLimitStore,
        clientIp,
        now(),
        env.rateLimitMax,
        env.rateLimitWindowMs,
      )
    ) {
      res.status(429).json({
        ok: false,
        errorCode: 'RATE_LIMITED',
        message:
          'Too many analysis requests from your connection. Please wait a minute and try again.',
      } satisfies AnalyzeApiResponse);
      return;
    }

    let body: Record<string, unknown> = {};
    if (typeof req.body === 'string') {
      try {
        body = JSON.parse(req.body) as Record<string, unknown>;
      } catch {
        res.status(400).json({
          ok: false,
          errorCode: 'INVALID_INPUT',
          message: 'Request body must be valid JSON.',
        } satisfies AnalyzeApiResponse);
        return;
      }
    } else if (req.body && typeof req.body === 'object') {
      body = req.body as Record<string, unknown>;
    }

    const validation = validateMessageInput(body.message, body.channel);
    if (!validation.valid) {
      res.status(400).json({
        ok: false,
        errorCode: 'INVALID_INPUT',
        message: validation.error,
      } satisfies AnalyzeApiResponse);
      return;
    }

    const deterministic = runDeterministicAnalysis(
      validation.message,
      validation.channel,
    );

    if (!env.apiKey || env.apiKey === 'your_gemini_api_key_here') {
      res.status(503).json({
        ok: false,
        errorCode: 'MISSING_API_KEY',
        setupRequired: true,
        message:
          'Live Gemini AI analysis is not configured on the server yet (GEMINI_API_KEY is missing). Below is the offline rule-based and URL pre-check only.',
        deterministicFallback: deterministic,
      } satisfies AnalyzeApiResponse);
      return;
    }

    const prompt = buildGeminiPrompt(
      validation.message,
      validation.channel,
      deterministic,
    );

    let rawAiText: string;
    try {
      rawAiText = await gemini.generateJson({
        apiKey: env.apiKey,
        model: env.model,
        prompt,
        timeoutMs: 15000,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      const errStatus =
        typeof err === 'object' && err !== null && 'status' in err
          ? String((err as { status?: unknown }).status)
          : 'unknown';
      const sanitizedErr = env.apiKey
        ? errMsg.split(env.apiKey).join('[REDACTED]')
        : errMsg;
      console.error(
        `[api/analyze] Gemini failure (model=${env.model}, status=${errStatus}): ${sanitizedErr.slice(0, 300)}`,
      );
      const isRateLimitError =
        errMsg.includes('429') || errMsg.toLowerCase().includes('quota');
      res.status(isRateLimitError ? 429 : 502).json({
        ok: false,
        errorCode: isRateLimitError ? 'RATE_LIMITED' : 'AI_UNAVAILABLE',
        message: isRateLimitError
          ? 'The Gemini AI service rate limit was reached. Please wait a moment and try again.'
          : 'Live Gemini AI analysis is temporarily unavailable. You can still review the offline rule-based and URL pre-check below.',
        deterministicFallback: deterministic,
      } satisfies AnalyzeApiResponse);
      return;
    }

    const parsedAi = parseAndValidateGeminiOutput(rawAiText);
    if (!parsedAi.ok) {
      res.status(502).json({
        ok: false,
        errorCode: 'AI_MALFORMED_OUTPUT',
        message:
          'The AI service returned an unexpected format that failed safety validation, so it was rejected. Review the offline rule-based pre-check below.',
        deterministicFallback: deterministic,
      } satisfies AnalyzeApiResponse);
      return;
    }

    const assessment = buildFinalAssessment({
      deterministic,
      aiAnalysis: parsedAi.data,
      aiStatus: 'verified',
      aiModelUsed: env.model,
    });

    res.status(200).json({
      ok: true,
      assessment,
    } satisfies AnalyzeApiResponse);
  };
}

export default createAnalyzeHandler();

import { describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createAnalyzeHandler } from '../../api/analyze';

function createMockReqRes(options: {
  method?: string;
  body?: unknown;
  ip?: string;
}) {
  let statusCode = 200;
  let jsonPayload: unknown = null;
  const headers: Record<string, string> = {};

  const req = {
    method: options.method ?? 'POST',
    body: options.body ?? {},
    headers: {
      'x-forwarded-for': options.ip ?? '203.0.113.10',
    },
    socket: { remoteAddress: options.ip ?? '203.0.113.10' },
  } as unknown as VercelRequest;

  const res = {
    setHeader(key: string, value: string) {
      headers[key] = value;
      return this;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      jsonPayload = payload;
      return this;
    },
  } as unknown as VercelResponse;

  return {
    req,
    res,
    getStatus: () => statusCode,
    getBody: () => jsonPayload as Record<string, unknown>,
  };
}

describe('Serverless /api/analyze Handler', () => {
  it('Rejects non-POST methods with 405', async () => {
    const handler = createAnalyzeHandler({ rateLimitStore: new Map() });
    const { req, res, getStatus, getBody } = createMockReqRes({ method: 'GET' });
    await handler(req, res);

    expect(getStatus()).toBe(405);
    expect(getBody().ok).toBe(false);
  });

  it('Returns 400 on empty input', async () => {
    const handler = createAnalyzeHandler({ rateLimitStore: new Map() });
    const { req, res, getStatus, getBody } = createMockReqRes({
      body: { message: '   ', channel: 'sms' },
    });
    await handler(req, res);

    expect(getStatus()).toBe(400);
    expect(getBody().errorCode).toBe('INVALID_INPUT');
  });

  it('Returns 503 with setupRequired when GEMINI_API_KEY is missing (never fakes AI)', async () => {
    const handler = createAnalyzeHandler({
      rateLimitStore: new Map(),
      getEnv: () => ({
        apiKey: undefined,
        model: 'gemini-2.5-flash',
        rateLimitMax: 20,
        rateLimitWindowMs: 60000,
      }),
    });

    const { req, res, getStatus, getBody } = createMockReqRes({
      body: {
        message: 'Urgent: Update your bank KYC at http://bit.ly/fake-kyc or card blocked.',
        channel: 'sms',
      },
    });
    await handler(req, res);

    expect(getStatus()).toBe(503);
    expect(getBody().ok).toBe(false);
    expect(getBody().errorCode).toBe('MISSING_API_KEY');
    expect(getBody().setupRequired).toBe(true);
    expect(getBody().deterministicFallback).toBeDefined();
  });

  it('12. Returns 502 AI_MALFORMED_OUTPUT when Gemini produces invalid schema JSON', async () => {
    const handler = createAnalyzeHandler({
      rateLimitStore: new Map(),
      getEnv: () => ({
        apiKey: 'test-key-only',
        model: 'gemini-2.5-flash',
        rateLimitMax: 20,
        rateLimitWindowMs: 60000,
      }),
      gemini: {
        generateJson: vi.fn().mockResolvedValue('{"unexpected": true}'),
      },
    });

    const { req, res, getStatus, getBody } = createMockReqRes({
      body: { message: 'Pay Rs 500 registration fee for job today', channel: 'whatsapp' },
    });
    await handler(req, res);

    expect(getStatus()).toBe(502);
    expect(getBody().ok).toBe(false);
    expect(getBody().errorCode).toBe('AI_MALFORMED_OUTPUT');
    expect(getBody().deterministicFallback).toBeDefined();
  });

  it('13. Returns 502 AI_UNAVAILABLE when Gemini request throws', async () => {
    const handler = createAnalyzeHandler({
      rateLimitStore: new Map(),
      getEnv: () => ({
        apiKey: 'test-key-only',
        model: 'gemini-2.5-flash',
        rateLimitMax: 20,
        rateLimitWindowMs: 60000,
      }),
      gemini: {
        generateJson: vi.fn().mockRejectedValue(new Error('Network failure')),
      },
    });

    const { req, res, getStatus, getBody } = createMockReqRes({
      body: { message: 'Hello, checking if dinner is ready.', channel: 'whatsapp' },
    });
    await handler(req, res);

    expect(getStatus()).toBe(502);
    expect(getBody().ok).toBe(false);
    expect(getBody().errorCode).toBe('AI_UNAVAILABLE');
  });

  it('Returns 200 with validated hybrid assessment when Gemini succeeds', async () => {
    const mockJson = JSON.stringify({
      classification: 'likely_scam',
      risk_level: 'high',
      summary: 'Asks for your OTP and pressures you with account blocking.',
      risk_score: 91,
      risk_score_label: 'Heuristic indicator score, not a probability',
      detected_indicators: ['Requests OTP', 'Threatens card blocking'],
      suspicious_phrases: ['Reply with OTP'],
      possible_scam_type: 'OTP Harvesting Scam',
      reasoning: ['Banks never ask for OTPs via SMS reply.'],
      recommended_actions: ['Ignore and block the sender.'],
      limitations: ['Sender identity was not verified.'],
    });

    const handler = createAnalyzeHandler({
      rateLimitStore: new Map(),
      getEnv: () => ({
        apiKey: 'test-key-only',
        model: 'gemini-2.5-flash',
        rateLimitMax: 20,
        rateLimitWindowMs: 60000,
      }),
      gemini: {
        generateJson: vi.fn().mockResolvedValue(mockJson),
      },
    });

    const { req, res, getStatus, getBody } = createMockReqRes({
      body: {
        message: 'Your card is blocked. Reply with OTP immediately.',
        channel: 'sms',
      },
    });
    await handler(req, res);

    expect(getStatus()).toBe(200);
    expect(getBody().ok).toBe(true);
    const assessment = getBody().assessment as Record<string, unknown>;
    expect(assessment.classification).toBe('likely_scam');
    expect(assessment.aiStatus).toBe('verified');
    expect(assessment.aiModelUsed).toBe('gemini-2.5-flash');
  });

  it('Enforces rate limit per IP', async () => {
    const handler = createAnalyzeHandler({
      rateLimitStore: new Map(),
      getEnv: () => ({
        apiKey: undefined,
        model: 'gemini-2.5-flash',
        rateLimitMax: 2,
        rateLimitWindowMs: 60000,
      }),
    });

    const first = createMockReqRes({ body: { message: 'hello world' }, ip: '198.51.100.5' });
    await handler(first.req, first.res);
    expect(first.getStatus()).toBe(503);

    const second = createMockReqRes({ body: { message: 'hello world' }, ip: '198.51.100.5' });
    await handler(second.req, second.res);
    expect(second.getStatus()).toBe(503);

    const third = createMockReqRes({ body: { message: 'hello world' }, ip: '198.51.100.5' });
    await handler(third.req, third.res);
    expect(third.getStatus()).toBe(429);
    expect(third.getBody().errorCode).toBe('RATE_LIMITED');
  });
});

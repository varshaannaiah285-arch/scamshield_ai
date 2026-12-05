import { buildFinalAssessment } from '../engine/decisionPolicy';
import type {
  AnalyzeApiError,
  AnalyzeApiResponse,
  FinalAssessment,
  MessageChannel,
} from '../engine/types';

export interface AnalyzeClientResult {
  ok: boolean;
  assessment: FinalAssessment | null;
  error: AnalyzeApiError | null;
}

export async function analyzeMessageRequest(
  message: string,
  channel: MessageChannel,
  signal?: AbortSignal,
): Promise<AnalyzeClientResult> {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, channel }),
      signal,
    });

    let payload: AnalyzeApiResponse | null = null;
    try {
      payload = (await response.json()) as AnalyzeApiResponse;
    } catch {
      return {
        ok: false,
        assessment: null,
        error: {
          ok: false,
          errorCode: 'AI_UNAVAILABLE',
          message:
            'Could not reach the analysis service. Make sure the backend API is running and try again.',
        },
      };
    }

    if (payload.ok) {
      return {
        ok: true,
        assessment: payload.assessment,
        error: null,
      };
    }

    // If the server returned a deterministic fallback alongside a Gemini error / missing key,
    // construct an honest fallback assessment clearly marked as NOT AI-verified.
    const fallbackAssessment = payload.deterministicFallback
      ? buildFinalAssessment({
          deterministic: payload.deterministicFallback,
          aiAnalysis: null,
          aiStatus:
            payload.errorCode === 'MISSING_API_KEY'
              ? 'not_configured'
              : payload.errorCode === 'AI_MALFORMED_OUTPUT'
                ? 'malformed_fallback'
                : 'unavailable',
          aiModelUsed: null,
        })
      : null;

    return {
      ok: false,
      assessment: fallbackAssessment,
      error: payload,
    };
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return {
      ok: false,
      assessment: null,
      error: {
        ok: false,
        errorCode: 'AI_UNAVAILABLE',
        message:
          'Network error while contacting the ScamShield analysis endpoint. Please check your connection and try again.',
      },
    };
  }
}

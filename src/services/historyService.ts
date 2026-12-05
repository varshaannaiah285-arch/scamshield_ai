import type { FinalAssessment, HistoryEntry, MessageChannel } from '../engine/types';

const STORAGE_KEY = 'scamshield_ai_history_v1';
const MAX_ENTRIES = 15;
const PREVIEW_LENGTH = 90;

/**
 * Masks long digit sequences (like possible phone numbers, OTPs, or account numbers)
 * before saving a short preview into browser localStorage.
 */
export function buildSafePreview(message: string): string {
  const collapsed = message.replace(/\s+/g, ' ').trim();
  const masked = collapsed.replace(/\b\d{5,}\b/g, (digits) => {
    if (digits.length <= 4) return digits;
    return `${'*'.repeat(digits.length - 2)}${digits.slice(-2)}`;
  });
  if (masked.length <= PREVIEW_LENGTH) {
    return masked;
  }
  return `${masked.slice(0, PREVIEW_LENGTH - 1)}…`;
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.analyzedAt === 'string' &&
        typeof item.messagePreview === 'string' &&
        Boolean(item.assessment),
    );
  } catch {
    return [];
  }
}

export function saveHistoryEntry(
  message: string,
  channel: MessageChannel,
  assessment: FinalAssessment,
): HistoryEntry[] {
  const entry: HistoryEntry = {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    analyzedAt: assessment.analyzedAt,
    channel,
    messagePreview: buildSafePreview(message),
    classification: assessment.classification,
    riskLevel: assessment.riskLevel,
    riskScore: assessment.riskScore,
    possibleScamType: assessment.possibleScamType,
    assessment,
  };

  const existing = loadHistory();
  const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function clearHistory(): HistoryEntry[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

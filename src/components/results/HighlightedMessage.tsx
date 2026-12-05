import type { ReactNode } from 'react';

interface HighlightedMessageProps {
  message: string;
  suspiciousPhrases: string[];
}

interface TextSegment {
  text: string;
  highlighted: boolean;
}

function splitHighlightedSegments(
  message: string,
  phrases: string[],
): TextSegment[] {
  const validPhrases = phrases
    .map((p) => p.trim())
    .filter((p) => p.length >= 2)
    // Match longer phrases first so overlapping shorter phrases don't break spans
    .sort((a, b) => b.length - a.length);

  if (validPhrases.length === 0 || !message) {
    return [{ text: message, highlighted: false }];
  }

  const lowerMsg = message.toLowerCase();
  const occupied = new Array<boolean>(message.length).fill(false);

  for (const phrase of validPhrases) {
    const lowerPhrase = phrase.toLowerCase();
    let startIndex = 0;
    while (startIndex < lowerMsg.length) {
      const idx = lowerMsg.indexOf(lowerPhrase, startIndex);
      if (idx === -1) break;
      let canMark = true;
      for (let i = idx; i < idx + lowerPhrase.length; i++) {
        if (occupied[i]) {
          canMark = false;
          break;
        }
      }
      if (canMark) {
        for (let i = idx; i < idx + lowerPhrase.length; i++) {
          occupied[i] = true;
        }
      }
      startIndex = idx + lowerPhrase.length;
    }
  }

  const segments: TextSegment[] = [];
  let currentText = '';
  let currentHighlight = occupied[0] ?? false;

  for (let i = 0; i < message.length; i++) {
    if (occupied[i] === currentHighlight) {
      currentText += message[i];
    } else {
      if (currentText) {
        segments.push({ text: currentText, highlighted: currentHighlight });
      }
      currentText = message[i];
      currentHighlight = occupied[i];
    }
  }
  if (currentText) {
    segments.push({ text: currentText, highlighted: currentHighlight });
  }
  return segments;
}

/**
 * Safely renders user-provided message text without dangerouslySetInnerHTML.
 * Every segment is rendered as plain React text nodes.
 */
export function HighlightedMessage({
  message,
  suspiciousPhrases,
}: HighlightedMessageProps): ReactNode {
  const segments = splitHighlightedSegments(message, suspiciousPhrases);

  return (
    <div className="rounded-xl border border-slate-700/70 bg-[#040916]/90 p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap break-words text-slate-200">
      {segments.map((segment, index) =>
        segment.highlighted ? (
          <mark
            key={index}
            className="rounded bg-red-500/25 px-1 py-0.5 font-medium text-red-100 ring-1 ring-red-400/45"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </div>
  );
}

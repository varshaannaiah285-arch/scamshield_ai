import { useRef, type FormEvent } from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  Eraser,
  Loader2,
  MessageSquare,
  ScanSearch,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { MAX_MESSAGE_LENGTH } from '../../engine/geminiSchema';
import type { MessageChannel } from '../../engine/types';
import { GlassPanel } from '../ui/GlassPanel';
import { SampleMessages, type SampleScenario } from './SampleMessages';

interface MessageAnalyzerProps {
  message: string;
  channel: MessageChannel;
  isLoading: boolean;
  validationError: string | null;
  onMessageChange: (value: string) => void;
  onChannelChange: (channel: MessageChannel) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onSelectSample: (scenario: SampleScenario) => void;
}

const CHANNELS: Array<{ id: MessageChannel; label: string }> = [
  { id: 'sms', label: 'SMS Text Message' },
  { id: 'whatsapp', label: 'WhatsApp Message' },
  { id: 'other', label: 'Other Chat / Alert' },
];

export function MessageAnalyzer({
  message,
  channel,
  isLoading,
  validationError,
  onMessageChange,
  onChannelChange,
  onAnalyze,
  onClear,
  onSelectSample,
}: MessageAnalyzerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const charCount = message.length;
  const isOverLimit = charCount > MAX_MESSAGE_LENGTH;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  const handlePasteFromClipboard = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          onMessageChange(text);
          textareaRef.current?.focus();
          return;
        }
      } catch {
        // Clipboard permission denied — focus textarea so user can paste manually
      }
    }
    textareaRef.current?.focus();
  };

  return (
    <section
      id="analyzer"
      aria-labelledby="analyzer-heading"
      className="scroll-mt-24"
    >
      <GlassPanel className="relative overflow-hidden p-5 sm:p-7">
        {/* Subtle scanning animation overlay when loading */}
        {isLoading && (
          <div
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-2xl bg-sky-950/35"
            aria-hidden="true"
          >
            <div className="animate-scan-beam h-24 w-full bg-gradient-to-b from-transparent via-cyan-400/25 to-transparent" />
          </div>
        )}

        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="analyzer-heading"
              className="flex items-center gap-2.5 text-xl font-bold text-white sm:text-2xl"
            >
              <ScanSearch className="h-6 w-6 text-sky-400" aria-hidden="true" />
              <span>Check a Suspicious Message</span>
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Paste the SMS or WhatsApp message below before clicking any link, replying, or
              sending money. No account needed.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Channel selector */}
          <fieldset>
            <legend className="mb-2 text-xs font-semibold tracking-wide text-slate-300 uppercase">
              Where did you receive this message?
            </legend>
            <div className="flex flex-wrap gap-2">
              {CHANNELS.map((item) => {
                const active = channel === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isLoading}
                    onClick={() => onChannelChange(item.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                      active
                        ? 'border border-sky-400 bg-sky-500/20 text-white shadow-[0_0_16px_rgba(56,189,248,0.22)]'
                        : 'border border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-sky-400/40 hover:text-white'
                    }`}
                  >
                    {item.id === 'whatsapp' ? (
                      <MessageSquare className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Smartphone className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Textarea input */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="scam-message-input"
                className="text-sm font-semibold text-slate-100"
              >
                Message text to inspect
              </label>
              <button
                type="button"
                disabled={isLoading}
                onClick={handlePasteFromClipboard}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-sky-200 transition hover:border-sky-300/60 hover:bg-sky-950/60 disabled:opacity-50"
              >
                <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Paste from clipboard</span>
              </button>
            </div>

            <textarea
              ref={textareaRef}
              id="scam-message-input"
              rows={6}
              value={message}
              disabled={isLoading}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder='Example: "URGENT: Your bank KYC is suspended today. Click http://bit.ly/3xyz to verify or your account will be blocked."'
              aria-describedby="message-helper-text message-char-count"
              aria-invalid={Boolean(validationError) || isOverLimit}
              className={`w-full resize-y rounded-xl border bg-[#040916]/95 p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-base ${
                validationError || isOverLimit
                  ? 'border-red-400/70 focus:border-red-400'
                  : 'border-sky-400/25 focus:border-sky-400'
              }`}
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <p id="message-helper-text" className="flex items-center gap-1.5 text-slate-400">
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                <span>
                  Privacy tip: Remove real personal passwords, PINs, or private OTP codes before
                  submitting.
                </span>
              </p>
              <span
                id="message-char-count"
                className={`font-mono ${
                  isOverLimit ? 'font-semibold text-red-400' : 'text-slate-400'
                }`}
              >
                {charCount} / {MAX_MESSAGE_LENGTH} characters
              </span>
            </div>
          </div>

          {/* Validation error */}
          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-400/45 bg-red-950/40 px-4 py-3 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isLoading || isOverLimit}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.35)] transition hover:from-sky-400 hover:to-cyan-300 disabled:cursor-not-allowed disabled:opacity-55 sm:text-base"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Analysing Threat Signals…</span>
                </>
              ) : (
                <>
                  <ScanSearch className="h-5 w-5" aria-hidden="true" />
                  <span>Analyse Message</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isLoading || message.length === 0}
              onClick={onClear}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          {/* Screen reader live status */}
          <div className="sr-only" aria-live="polite">
            {isLoading
              ? 'Analysing message using rule checks, URL inspection, and Google Gemini AI.'
              : ''}
          </div>
        </form>

        {/* Sample Scenarios */}
        <div className="mt-6 border-t border-sky-400/15 pt-5">
          <SampleMessages onSelectSample={onSelectSample} disabled={isLoading} />
        </div>
      </GlassPanel>
    </section>
  );
}

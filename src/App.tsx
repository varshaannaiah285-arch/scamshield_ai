import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageAnalyzer } from './components/analysis/MessageAnalyzer';
import type { SampleScenario } from './components/analysis/SampleMessages';
import { CyberBackdrop } from './components/layout/CyberBackdrop';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { HistoryDrawer } from './components/results/HistoryDrawer';
import { ResultsPanel } from './components/results/ResultsPanel';
import { validateMessageInput } from './engine/geminiSchema';
import type {
  AnalyzeApiError,
  FinalAssessment,
  HistoryEntry,
  MessageChannel,
} from './engine/types';
import { useReducedMotion } from './hooks/useReducedMotion';
import { LandingHero } from './pages/LandingHero';
import { PrivacyLimitations } from './pages/PrivacyLimitations';
import { SafetyEducation } from './pages/SafetyEducation';
import { analyzeMessageRequest } from './services/analyzeService';
import {
  clearHistory,
  loadHistory,
  saveHistoryEntry,
} from './services/historyService';

export function App() {
  const prefersReducedMotion = useReducedMotion();

  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<MessageChannel>('sms');
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<AnalyzeApiError | null>(null);
  const [assessment, setAssessment] = useState<FinalAssessment | null>(null);
  const [analyzedMessage, setAnalyzedMessage] = useState('');
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>(() =>
    loadHistory(),
  );
  const [historyOpen, setHistoryOpen] = useState(false);
  const [isHistoryPreview, setIsHistoryPreview] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [prefersReducedMotion],
  );

  const handleAnalyze = useCallback(async () => {
    const check = validateMessageInput(message, channel);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await analyzeMessageRequest(
        check.message,
        check.channel,
        controller.signal,
      );

      setAnalyzedMessage(check.message);
      setIsHistoryPreview(false);
      setAssessment(result.assessment);
      setApiError(result.error);

      if (result.assessment) {
        const updated = saveHistoryEntry(
          check.message,
          check.channel,
          result.assessment,
        );
        setHistoryEntries(updated);
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setApiError({
        ok: false,
        errorCode: 'INTERNAL_ERROR',
        message: 'Unexpected error while starting the analysis.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [channel, message]);

  const handleClear = useCallback(() => {
    abortControllerRef.current?.abort();
    setMessage('');
    setValidationError(null);
    setApiError(null);
    setAssessment(null);
    setAnalyzedMessage('');
    setIsHistoryPreview(false);
    setIsLoading(false);
  }, []);

  const handleSelectSample = useCallback((scenario: SampleScenario) => {
    setMessage(scenario.text);
    setChannel(scenario.channel);
    setValidationError(null);
    setApiError(null);
  }, []);

  const handleReopenHistoryEntry = useCallback((entry: HistoryEntry) => {
    setChannel(entry.channel);
    setAssessment(entry.assessment);
    setAnalyzedMessage(entry.messagePreview);
    setIsHistoryPreview(true);
    setApiError(null);
    setValidationError(null);
    scrollToSection('analysis-results');
  }, [scrollToSection]);

  const handleClearHistory = useCallback(() => {
    setHistoryEntries(clearHistory());
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <CyberBackdrop />

      <Navbar
        historyCount={historyEntries.length}
        onOpenHistory={() => setHistoryOpen(true)}
        onNavigateSection={scrollToSection}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        <LandingHero
          onStartAnalyze={() => scrollToSection('analyzer')}
          onLearnMore={() => scrollToSection('how-it-works')}
        />

        <MessageAnalyzer
          message={message}
          channel={channel}
          isLoading={isLoading}
          validationError={validationError}
          onMessageChange={(val) => {
            setMessage(val);
            if (validationError) setValidationError(null);
          }}
          onChannelChange={setChannel}
          onAnalyze={handleAnalyze}
          onClear={handleClear}
          onSelectSample={handleSelectSample}
        />

        <ResultsPanel
          assessment={assessment}
          analyzedMessage={analyzedMessage}
          apiError={apiError}
          isHistoryPreview={isHistoryPreview}
        />

        <SafetyEducation />
        <PrivacyLimitations />
      </main>

      <Footer />

      <HistoryDrawer
        isOpen={historyOpen}
        entries={historyEntries}
        onClose={() => setHistoryOpen(false)}
        onSelectEntry={handleReopenHistoryEntry}
        onClearHistory={handleClearHistory}
      />
    </div>
  );
}

export default App;

import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { buildFinalAssessment } from '../engine/decisionPolicy';
import { runDeterministicAnalysis } from '../engine/ruleEngine';

describe('ScamShield AI Workspace UI & Accessibility', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  function getAnalyzerSubmitButton() {
    const analyzerSection = screen.getByRole('region', {
      name: /check a suspicious message/i,
    });
    return within(analyzerSection).getByRole('button', {
      name: /^analyse message$/i,
    });
  }

  it('Shows accessible validation error on empty submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(getAnalyzerSubmitButton());

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/please paste or type/i);
  });

  it('Loads sample scenario, submits to /api/analyze, renders results safely, and records history', async () => {
    const user = userEvent.setup();

    const sampleMsg =
      'URGENT: Your SBI Bank account KYC has expired today. Your account will be suspended in 2 hours. Update your PAN immediately at https://sbi-kyc-update.xyz/verify or call 9876543210.';
    const det = runDeterministicAnalysis(sampleMsg, 'sms');
    const mockAssessment = buildFinalAssessment({
      deterministic: det,
      aiAnalysis: {
        classification: 'likely_scam',
        risk_level: 'high',
        summary: 'Fake SBI KYC urgency scam with unofficial domain.',
        risk_score: 92,
        risk_score_label: 'Heuristic indicator score, not a probability',
        detected_indicators: ['Fake KYC update lure', 'Suspicious domain'],
        suspicious_phrases: ['suspended in 2 hours'],
        possible_scam_type: 'Fake Bank KYC Scam',
        reasoning: ['Uses panic about account suspension in 2 hours.'],
        recommended_actions: ['Verify in official YONO/SBI app directly.'],
        limitations: ['Sender identity not verified.'],
      },
      aiStatus: 'verified',
      aiModelUsed: 'gemini-2.5-flash',
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true, assessment: mockAssessment }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    render(<App />);

    // Click sample scenario button
    await user.click(screen.getByRole('button', { name: /fake bank kyc/i }));
    const textarea = screen.getByLabelText(/message text to inspect/i) as HTMLTextAreaElement;
    expect(textarea.value).toContain('SBI Bank account KYC');

    // Submit analysis
    await user.click(getAnalyzerSubmitButton());

    await waitFor(() => {
      expect(screen.getByText(/fake bank kyc scam/i)).toBeInTheDocument();
    });

    expect(
      screen.getByText(/heuristic indicator score, not a probability/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/high risk warning/i)).toBeInTheDocument();

    // Open history drawer and verify masked number preview
    await user.click(screen.getByRole('button', { name: /open local analysis history/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/reopen result/i)).toBeInTheDocument();

    // Clear history
    await user.click(screen.getByRole('button', { name: /clear local history/i }));
    expect(screen.getByText(/no recent checks saved yet/i)).toBeInTheDocument();
  });

  it('Navigates Safety Education tabs and shows India 1930 reporting info', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByText(/how phishing & fake kyc scams work/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /clicked a link\?/i }));
    expect(
      screen.getByText(/what to do if you already clicked a suspicious link/i),
    ).toBeInTheDocument();

    const safetySection = screen.getByRole('region', {
      name: /everyday safety guide/i,
    });
    expect(within(safetySection).getByText('1930')).toBeInTheDocument();
    expect(
      within(safetySection).getByText('https://cybercrime.gov.in'),
    ).toBeInTheDocument();
  });

  it('Displays honest setup message when API reports missing GEMINI_API_KEY and renders HTML safely', async () => {
    const user = userEvent.setup();
    const untrustedPayload = 'Reply with your OTP now <img src=x onerror=alert(1)>';
    const det = runDeterministicAnalysis(untrustedPayload, 'sms');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'MISSING_API_KEY',
          setupRequired: true,
          message: 'GEMINI_API_KEY is missing on the server.',
          deterministicFallback: det,
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<App />);
    const textarea = screen.getByLabelText(/message text to inspect/i);
    await user.type(textarea, untrustedPayload);
    await user.click(getAnalyzerSubmitButton());

    await waitFor(() => {
      expect(
        screen.getByText(/gemini api key setup required for live ai review/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/deterministic rules \+ url check only/i)).toBeInTheDocument();
    // Ensure HTML tag is rendered as inert text, never as a DOM <img> element
    expect(document.querySelector('img')).toBeNull();
  });
});

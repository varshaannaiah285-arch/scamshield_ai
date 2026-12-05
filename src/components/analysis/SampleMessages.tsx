import type { MessageChannel } from '../../engine/types';
import { Sparkles } from 'lucide-react';

export interface SampleScenario {
  id: string;
  label: string;
  tag: string;
  channel: MessageChannel;
  text: string;
}

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'bank-kyc',
    label: 'Fake Bank KYC',
    tag: 'Example Scam',
    channel: 'sms',
    text: 'URGENT: Your SBI Bank account KYC has expired today. Your account will be suspended in 2 hours. Update your PAN immediately at https://sbi-kyc-update.xyz/verify or call 9876543210.',
  },
  {
    id: 'courier-fee',
    label: 'Courier Customs Fee',
    tag: 'Example Scam',
    channel: 'whatsapp',
    text: 'India Post: Your parcel could not be delivered due to incomplete address and is held at customs. Pay Rs 25 redelivery clearance fee within 12 hours at https://bit.ly/3xParcelTrack',
  },
  {
    id: 'job-fee',
    label: 'Part-Time Job Fee',
    tag: 'Example Scam',
    channel: 'whatsapp',
    text: 'Congratulations! You are selected for work from home part-time job earning Rs 3,500 daily by liking videos on Telegram. Pay a refundable registration fee of Rs 999 to start today.',
  },
  {
    id: 'otp-harvest',
    label: 'OTP Harvesting',
    tag: 'Example Scam',
    channel: 'sms',
    text: 'Dear customer, your debit card has been temporarily blocked. Reply with the 6-digit OTP and your ATM PIN now to verify ownership and restore access.',
  },
  {
    id: 'police-arrest',
    label: 'Fake Police Threat',
    tag: 'Example Scam',
    channel: 'whatsapp',
    text: 'CBI Cyber Crime Notice: An illegal parcel was seized in your name. An arrest warrant and FIR have been filed. Stay on video call, keep this strictly confidential, do not inform anyone, and pay verification deposit.',
  },
  {
    id: 'legit-appointment',
    label: 'Clinic Appointment',
    tag: 'Example Genuine',
    channel: 'sms',
    text: 'Reminder: Your dental checkup appointment at City Care Clinic is confirmed for tomorrow at 10:30 AM. Reply YES to confirm or call our reception desk if you need to reschedule.',
  },
  {
    id: 'ambiguous-bank',
    label: 'Ambiguous Alert',
    tag: 'Example Ambiguous',
    channel: 'sms',
    text: 'Your bank statement for November is ready. Please check your registered mobile banking app for details.',
  },
];

interface SampleMessagesProps {
  onSelectSample: (scenario: SampleScenario) => void;
  disabled?: boolean;
}

export function SampleMessages({
  onSelectSample,
  disabled = false,
}: SampleMessagesProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
        <Sparkles className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
        <span>Try an example message (clearly marked sample scenarios):</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {SAMPLE_SCENARIOS.map((sample) => (
          <button
            key={sample.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectSample(sample)}
            className="group inline-flex items-center gap-1.5 rounded-xl border border-sky-400/25 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-300/60 hover:bg-sky-950/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{sample.label}</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400 group-hover:text-sky-200">
              {sample.tag}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

import type { Classification, RiskLevel } from '../../engine/types';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';

export function getClassificationMeta(classification: Classification): {
  label: string;
  shortLabel: string;
  badgeClass: string;
  barClass: string;
  ringClass: string;
  panelVariant: 'danger' | 'amber' | 'neutral' | 'green';
} {
  switch (classification) {
    case 'likely_scam':
      return {
        label: 'Likely Scam',
        shortLabel: 'High Fraud Risk',
        badgeClass:
          'bg-red-500/20 text-red-200 border border-red-400/50',
        barClass: 'bg-gradient-to-r from-red-500 to-rose-400',
        ringClass: 'text-red-400',
        panelVariant: 'danger',
      };
    case 'suspicious':
      return {
        label: 'Suspicious',
        shortLabel: 'Caution Advised',
        badgeClass:
          'bg-amber-500/20 text-amber-200 border border-amber-400/50',
        barClass: 'bg-gradient-to-r from-amber-500 to-yellow-400',
        ringClass: 'text-amber-300',
        panelVariant: 'amber',
      };
    case 'likely_legitimate':
      return {
        label: 'Likely Legitimate',
        shortLabel: 'Lower Risk Indicators',
        badgeClass:
          'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45',
        barClass: 'bg-gradient-to-r from-emerald-500 to-teal-400',
        ringClass: 'text-emerald-300',
        panelVariant: 'green',
      };
    case 'uncertain':
    default:
      return {
        label: 'Uncertain',
        shortLabel: 'Needs Manual Verification',
        badgeClass:
          'bg-slate-600/35 text-slate-200 border border-slate-400/40',
        barClass: 'bg-gradient-to-r from-sky-400 to-slate-400',
        ringClass: 'text-slate-300',
        panelVariant: 'neutral',
      };
  }
}

export function getRiskLevelLabel(riskLevel: RiskLevel): string {
  switch (riskLevel) {
    case 'critical':
      return 'Critical Risk';
    case 'high':
      return 'High Risk';
    case 'medium':
      return 'Medium Risk';
    case 'low':
      return 'Low Risk';
    case 'unknown':
    default:
      return 'Unknown / Unverified';
  }
}

export function ClassificationBadge({
  classification,
  size = 'md',
}: {
  classification: Classification;
  size?: 'sm' | 'md' | 'lg';
}) {
  const meta = getClassificationMeta(classification);
  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-xs gap-1.5'
      : size === 'lg'
        ? 'px-4 py-1.5 text-sm font-semibold gap-2'
        : 'px-3 py-1 text-xs font-medium gap-1.5';

  const Icon =
    classification === 'likely_scam'
      ? AlertOctagon
      : classification === 'suspicious'
        ? AlertTriangle
        : classification === 'likely_legitimate'
          ? CheckCircle2
          : HelpCircle;

  return (
    <span
      className={`inline-flex items-center rounded-full ${meta.badgeClass} ${sizeClass}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

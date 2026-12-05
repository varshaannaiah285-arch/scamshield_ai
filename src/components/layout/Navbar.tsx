import { useState } from 'react';
import { History, Menu, ShieldCheck, X } from 'lucide-react';

interface NavbarProps {
  historyCount: number;
  onOpenHistory: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'analyzer', label: 'Analyse Message' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'safety-guide', label: 'Safety Guide' },
  { id: 'privacy', label: 'Privacy & AI Limits' },
];

export function Navbar({
  historyCount,
  onOpenHistory,
  onNavigateSection,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sky-400/15 bg-[#030712]/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => handleLinkClick('top')}
          className="group flex items-center gap-2.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 text-sky-300 shadow-[0_0_18px_rgba(56,189,248,0.25)] transition group-hover:border-sky-300/60">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">
              SCAMSHIELD <span className="text-sky-400">AI</span>
            </span>
            <span className="block text-[11px] font-medium text-slate-400">
              Approach-Stage Fraud Shield
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => handleLinkClick(link.id)}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-sky-500/10 hover:text-white"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-400/30 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-100 transition hover:border-sky-300/60 hover:bg-sky-950/60 sm:text-sm"
            aria-label={`Open local analysis history (${historyCount} saved)`}
          >
            <History className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>History</span>
            <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-xs font-semibold text-sky-200">
              {historyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-200 md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-sky-400/15 bg-[#050d1d] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-sky-500/10 hover:text-white"
              >
                {link.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

import {
  LayoutGrid,
  Plus,
  Settings2,
  Trophy,
  Wallet,
} from 'lucide-react';
import { formatINR } from '../utils/tournamentLogic';
import type { ActiveTab } from '../types/tournament';

interface TopHeaderProps {
  walletBalance: number;
  onOpenWallet: () => void;
  onGoHome: () => void;
}

export function TopHeader({
  walletBalance,
  onOpenWallet,
  onGoHome,
}: TopHeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="font-display font-extrabold text-[22px] sm:text-2xl tracking-[0.02em] text-zinc-950 whitespace-nowrap shrink-0 min-h-[44px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-lg"
          aria-label="Go to All Tournament gallery"
        >
          FF MAX ARENA
        </button>

        <button
          type="button"
          onClick={onOpenWallet}
          className="inline-flex items-center gap-2 bg-zinc-950 hover:bg-zinc-800 text-white pl-3 pr-2 py-1.5 rounded-xl min-h-[40px] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          aria-label={`Wallet balance ${formatINR(walletBalance)}. Open wallet`}
        >
          <Wallet className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
          <span className="font-mono-num text-sm font-bold whitespace-nowrap">
            {formatINR(walletBalance)}
          </span>
          <span
            className="w-6 h-6 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          </span>
        </button>
      </div>
    </header>
  );
}

interface BottomNavProps {
  activeTab: ActiveTab;
  matchesCount: number;
  onSelectTab: (tab: ActiveTab) => void;
}

export function BottomNav({
  activeTab,
  matchesCount,
  onSelectTab,
}: BottomNavProps) {
  const tabs: { id: ActiveTab; label: string; icon: typeof LayoutGrid }[] = [
    { id: 'tournaments', label: 'Tournaments', icon: LayoutGrid },
    { id: 'matches', label: matchesCount > 0 ? `Matches (${matchesCount})` : 'Matches', icon: Trophy },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'admin', label: 'Admin', icon: Settings2 },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200 pb-safe"
      aria-label="Main navigation"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-4 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700 ${
                isActive
                  ? 'text-blue-700'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[3px] rounded-b-full bg-blue-700"
                  aria-hidden="true"
                />
              )}
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

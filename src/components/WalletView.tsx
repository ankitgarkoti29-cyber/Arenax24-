import { ArrowDownLeft, ArrowUpRight, Plus, Wallet } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatINR } from '../utils/tournamentLogic';
import type { WalletTransaction } from '../types/tournament';

interface WalletViewProps {
  walletBalance: number;
  winningsBalance: number;
  transactions: WalletTransaction[];
  onAddFunds: (amount: number) => void;
}

const PRESET_AMOUNTS = [100, 250, 500, 1000];

export function WalletView({
  walletBalance,
  winningsBalance,
  transactions,
  onAddFunds,
}: WalletViewProps) {
  const [customAmount, setCustomAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleCustomSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const amount = Number(customAmount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 50000) {
      setError('Enter an amount between ₹1 and ₹50,000.');
      return;
    }
    onAddFunds(Math.round(amount));
    setCustomAmount('');
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24 bg-white">
      <div className="mb-5">
        <h1 className="font-display font-extrabold text-[34px] sm:text-[42px] leading-none tracking-tight text-zinc-950 uppercase">
          WALLET
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 mt-1.5">
          Manage your entry fee balance and match history.
        </p>
      </div>

      {/* Black Wallet Balance Container */}
      <section className="rounded-2xl bg-zinc-950 text-white p-5 sm:p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 inline-flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-blue-400" aria-hidden="true" />
              Total Balance
            </p>
            <p
              className="font-mono-num text-4xl sm:text-5xl font-bold tracking-tight mt-2"
              data-testid="wallet-balance-amount"
            >
              {formatINR(walletBalance)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Winnings
            </p>
            <p className="font-mono-num text-lg font-bold text-blue-300 mt-1">
              {formatINR(winningsBalance)}
            </p>
          </div>
        </div>

        <div className="mt-5 pt-5 border-t border-white/10">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-300 mb-2.5">
            Add Funds
          </p>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {PRESET_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => onAddFunds(amt)}
                className="h-11 rounded-xl bg-white/10 hover:bg-blue-700 text-white font-mono-num text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                +{formatINR(amt)}
              </button>
            ))}
          </div>
          <form onSubmit={handleCustomSubmit} className="flex gap-2">
            <input
              type="number"
              min="1"
              max="50000"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="Custom amount (₹)"
              aria-label="Custom deposit amount in rupees"
              className="flex-1 h-11 px-3.5 rounded-xl bg-white/10 border border-white/15 text-sm font-mono-num text-white placeholder:text-zinc-400 focus:outline-none focus:border-blue-400"
            />
            <button
              type="submit"
              className="px-4 h-11 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add
            </button>
          </form>
          {error && (
            <p className="text-xs text-amber-300 mt-2" role="alert">
              {error}
            </p>
          )}
        </div>
      </section>

      {/* Transactions */}
      <section>
        <h2 className="font-display font-bold text-2xl uppercase text-zinc-950 mb-3">
          Recent Transactions
        </h2>
        {transactions.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 p-8 text-center text-sm text-zinc-500">
            No transactions yet. Add funds or join a tournament to see activity.
          </div>
        ) : (
          <div className="divide-y divide-zinc-200 border-y border-zinc-200">
            {transactions.map((tx) => {
              const isCredit = tx.type === 'DEPOSIT' || tx.type === 'WINNING' || tx.type === 'REFUND';
              return (
                <div
                  key={tx.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isCredit
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-950 truncate">
                        {tx.label}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {tx.type.replace('_', ' ')} · {tx.createdAt}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`font-mono-num text-sm font-bold whitespace-nowrap shrink-0 ${
                      isCredit ? 'text-emerald-700' : 'text-zinc-950'
                    }`}
                  >
                    {isCredit ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

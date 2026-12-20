import { AlertCircle, Wallet, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  canJoinTournament,
  formatINR,
  validateRegistrationInput,
} from '../utils/tournamentLogic';
import type { Tournament } from '../types/tournament';

interface JoinTournamentModalProps {
  tournament: Tournament;
  walletBalance: number;
  alreadyJoined: boolean;
  onClose: () => void;
  onConfirmJoin: (payload: { ign: string; gameUid: string }) => Promise<void> | void;
  onGoToWallet: () => void;
}

export function JoinTournamentModal({
  tournament,
  walletBalance,
  alreadyJoined,
  onClose,
  onConfirmJoin,
  onGoToWallet,
}: JoinTournamentModalProps) {
  const [ign, setIgn] = useState('');
  const [gameUid, setGameUid] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const eligibility = canJoinTournament(tournament, walletBalance, alreadyJoined);
  const insufficientBalance =
    !alreadyJoined && walletBalance < tournament.entryFee;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!eligibility.ok) {
      setError(eligibility.reason || 'Cannot join this tournament.');
      return;
    }

    const validationError = validateRegistrationInput({ ign, gameUid });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirmJoin({
        ign: ign.trim(),
        gameUid: gameUid.trim(),
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Registration failed. Try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border-t-[1.5px] sm:border-[1.5px] border-zinc-900 overflow-hidden">
        <div className="w-10 h-1 bg-zinc-300 rounded-full mx-auto mt-3 sm:hidden" aria-hidden="true" />

        <div className="px-5 pt-4 pb-3 border-b border-zinc-200 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              Confirm Slot Registration
            </p>
            <h2
              id="join-modal-title"
              className="font-display font-extrabold text-2xl leading-tight uppercase text-zinc-950 mt-0.5"
            >
              {tournament.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close registration modal"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Summary */}
          <div className="rounded-xl bg-zinc-950 text-white p-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] text-zinc-400 uppercase tracking-wide">
                Entry Fee
              </p>
              <p className="font-mono-num text-lg font-bold">
                {tournament.entryFee === 0
                  ? 'FREE'
                  : formatINR(tournament.entryFee)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-zinc-400 uppercase tracking-wide inline-flex items-center gap-1 justify-end">
                <Wallet className="w-3 h-3 text-blue-400" aria-hidden="true" />
                Wallet Balance
              </p>
              <p className="font-mono-num text-lg font-bold text-blue-300">
                {formatINR(walletBalance)}
              </p>
            </div>
          </div>

          {insufficientBalance ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm text-amber-900">
              <p className="font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                Insufficient Balance
              </p>
              <p className="mt-1 text-xs text-amber-800">
                Add at least {formatINR(tournament.entryFee - walletBalance)} to join this match.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToWallet();
                }}
                className="mt-3 px-4 py-2 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 min-h-[40px]"
              >
                Go to Wallet
              </button>
            </div>
          ) : (
            <>
              <div>
                <label
                  htmlFor="join-ign"
                  className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1.5"
                >
                  In-Game Name (IGN)
                </label>
                <input
                  id="join-ign"
                  type="text"
                  value={ign}
                  onChange={(e) => setIgn(e.target.value)}
                  placeholder="e.g. ViperFF"
                  maxLength={32}
                  required
                  className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-950 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                />
              </div>

              <div>
                <label
                  htmlFor="join-uid"
                  className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1.5"
                >
                  Free Fire MAX UID
                </label>
                <input
                  id="join-uid"
                  type="text"
                  inputMode="numeric"
                  value={gameUid}
                  onChange={(e) => setGameUid(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="e.g. 1948273610"
                  maxLength={20}
                  required
                  className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 bg-white text-sm font-mono-num text-zinc-950 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                />
              </div>
            </>
          )}

          {error && (
            <p className="text-xs font-semibold text-red-700 flex items-center gap-1.5" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-12 rounded-xl border border-zinc-300 text-zinc-900 font-semibold text-sm hover:bg-zinc-100 transition-colors"
            >
              Cancel
            </button>
            {!insufficientBalance && (
              <button
                type="submit"
                disabled={submitting || !eligibility.ok}
                className="flex-[1.5] h-12 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-zinc-300 text-white font-bold text-sm uppercase tracking-wide transition-colors"
              >
                {submitting ? 'Joining...' : 'Confirm Join'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

import { CalendarClock, CheckCircle2, Trophy, User } from 'lucide-react';
import { formatINR } from '../utils/tournamentLogic';
import type { Registration } from '../types/tournament';

interface MatchesViewProps {
  registrations: Registration[];
  onBrowseGallery: () => void;
}

export function MatchesView({
  registrations,
  onBrowseGallery,
}: MatchesViewProps) {
  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24 bg-white">
      <div className="mb-5">
        <h1 className="font-display font-extrabold text-[34px] sm:text-[42px] leading-none tracking-tight text-zinc-950 uppercase">
          MY MATCHES
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 mt-1.5">
          {registrations.length}{' '}
          {registrations.length === 1 ? 'Registered Match' : 'Registered Matches'}
        </p>
      </div>

      {registrations.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-zinc-200 p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto mb-3">
            <Trophy className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-display font-bold text-2xl uppercase text-zinc-950">
            No Joined Matches Yet
          </h2>
          <p className="text-sm text-zinc-500 mt-1 max-w-sm mx-auto">
            Select a Free Fire MAX category from the gallery and join an upcoming tournament to track it here.
          </p>
          <button
            type="button"
            onClick={onBrowseGallery}
            className="mt-5 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold uppercase tracking-wide min-h-[44px] transition-colors"
          >
            Browse Tournaments
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {registrations.map((reg) => (
            <article
              key={reg.id}
              className="rounded-2xl border-[1.5px] border-zinc-900 bg-white p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-display font-extrabold text-2xl leading-tight uppercase text-zinc-950">
                    {reg.tournamentName}
                  </h2>
                  <p className="text-xs text-zinc-600 mt-1 inline-flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                    {reg.matchTime}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {reg.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-200 text-xs">
                <div>
                  <p className="text-zinc-500 uppercase font-semibold">Player</p>
                  <p className="font-semibold text-zinc-950 mt-0.5 inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
                    {reg.ign}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase font-semibold">FF UID</p>
                  <p className="font-mono-num font-semibold text-zinc-950 mt-0.5">
                    {reg.gameUid}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase font-semibold">Entry Paid</p>
                  <p className="font-mono-num font-bold text-zinc-950 mt-0.5">
                    {formatINR(reg.entryFee)}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase font-semibold">Prize Pool</p>
                  <p className="font-mono-num font-bold text-blue-700 mt-0.5">
                    {formatINR(reg.prizePool)}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Search,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { CategoryArtwork } from './CategoryArtwork';
import { CategoryIcon } from './CategoryIcon';
import {
  filterTournaments,
  formatINR,
  getSlotsFilledPercent,
  getStatusLabel,
} from '../utils/tournamentLogic';
import type {
  Registration,
  Tournament,
  TournamentCategory,
  TournamentStatus,
} from '../types/tournament';

interface CategoryDetailViewProps {
  category: TournamentCategory;
  tournaments: Tournament[];
  registrations: Registration[];
  onBack: () => void;
  onJoinClick: (tournament: Tournament) => void;
}

const STATUS_TABS: { id: 'ALL' | TournamentStatus; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'OPEN', label: 'Open' },
  { id: 'FILLING_FAST', label: 'Filling Fast' },
  { id: 'CLOSED', label: 'Closed' },
];

export function CategoryDetailView({
  category,
  tournaments,
  registrations,
  onBack,
  onJoinClick,
}: CategoryDetailViewProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | TournamentStatus>('ALL');
  const [query, setQuery] = useState('');

  const filtered = filterTournaments(tournaments, category.id, statusFilter, query);
  const totalInCategory = tournaments.filter((t) => t.categoryId === category.id).length;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-24 bg-white">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-zinc-300 text-zinc-950 hover:bg-zinc-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          aria-label="Back to All Tournament"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm font-semibold min-w-0 overflow-hidden"
        >
          <button
            type="button"
            onClick={onBack}
            className="text-zinc-500 hover:text-zinc-950 uppercase tracking-normal whitespace-nowrap shrink-0"
          >
            ALL TOURNAMENT
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
          <span className="text-blue-700 uppercase tracking-normal truncate">
            {category.name}
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0 hidden sm:inline" aria-hidden="true" />
          <span className="text-zinc-950 uppercase tracking-normal whitespace-nowrap shrink-0 hidden sm:inline">
            AVAILABLE TOURNAMENTS
          </span>
        </nav>
      </div>

      {/* Category Banner */}
      <div className="relative rounded-2xl border-[1.5px] border-zinc-900 overflow-hidden mb-5 bg-zinc-900">
        <div className="h-36 sm:h-48 w-full">
          <CategoryArtwork
            imageUrl={category.imageUrl}
            artKey={category.artKey}
            alt={category.name}
            iconKey={category.iconKey}
            className="w-full h-full"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
              <CategoryIcon iconKey={category.iconKey} className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
                Available Tournaments
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-none uppercase text-white tracking-[0.02em] truncate">
                {category.name}
              </h1>
            </div>
          </div>
          <p className="font-mono-num text-xs sm:text-sm font-semibold text-white/90 whitespace-nowrap shrink-0">
            {totalInCategory} Listed
          </p>
        </div>
      </div>

      {/* Interactive Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div
          className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-xl overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Filter tournaments by registration status"
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 min-h-[36px] transition-colors ${
                  active
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tournament or map..."
            aria-label="Search tournaments"
            className="w-full h-11 pl-9 pr-3 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
          />
        </div>
      </div>

      {/* Tournament Cards List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-zinc-200 p-10 text-center">
          <p className="font-display text-2xl font-bold uppercase text-zinc-900">
            No Tournaments Available
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            No matches match the current filter. Check another status or add one in Admin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filtered.map((tournament) => {
            const joined = registrations.some(
              (r) => r.tournamentId === tournament.id,
            );
            const filledPct = getSlotsFilledPercent(
              tournament.totalSlots,
              tournament.availableSlots,
            );
            const isClosed =
              tournament.status === 'CLOSED' ||
              tournament.status === 'COMPLETED' ||
              tournament.availableSlots <= 0;
            const statusText = joined
              ? 'Joined'
              : getStatusLabel(tournament.status);

            return (
              <article
                key={tournament.id}
                className="rounded-2xl border-[1.5px] border-zinc-900 bg-white overflow-hidden flex flex-col"
              >
                {/* Tournament Banner */}
                <div className="relative h-36 sm:h-40 bg-zinc-900 overflow-hidden">
                  <CategoryArtwork
                    imageUrl={tournament.bannerUrl || category.imageUrl}
                    artKey={tournament.artKey || category.artKey}
                    alt={tournament.name}
                    iconKey={category.iconKey}
                    className="w-full h-full"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 flex items-end justify-between gap-2">
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight uppercase text-white tracking-[0.02em]">
                      {tournament.name}
                    </h2>
                    <span
                      className={`text-xs font-bold whitespace-nowrap shrink-0 ${
                        joined
                          ? 'text-emerald-300'
                          : tournament.status === 'FILLING_FAST'
                            ? 'text-amber-300'
                            : isClosed
                              ? 'text-zinc-300'
                              : 'text-blue-200'
                      }`}
                    >
                      {statusText}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex flex-col gap-3.5 flex-1">
                  <div className="flex items-center justify-between text-xs text-zinc-600 gap-2">
                    <span className="truncate">
                      {tournament.mapName}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {tournament.modeLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-medium text-zinc-700">
                      <CalendarClock className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                      {tournament.matchTime}
                    </span>
                  </div>

                  {/* Entry Fee & Prize Pool */}
                  <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-zinc-200">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                        Entry Fee
                      </p>
                      <p className="font-mono-num text-lg font-bold text-zinc-950 mt-0.5">
                        {tournament.entryFee === 0
                          ? 'FREE'
                          : formatINR(tournament.entryFee)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
                        Prize Pool
                      </p>
                      <p className="font-mono-num text-lg font-bold text-blue-700 mt-0.5">
                        {formatINR(tournament.prizePool)}
                      </p>
                    </div>
                  </div>

                  {/* Slot Progress */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-zinc-600 font-medium">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-mono-num">
                          {tournament.availableSlots} available
                        </span>
                      </span>
                      <span className="font-mono-num text-zinc-500">
                        Total {tournament.totalSlots} slots
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          isClosed
                            ? 'bg-zinc-500'
                            : tournament.status === 'FILLING_FAST'
                              ? 'bg-amber-600'
                              : 'bg-blue-700'
                        }`}
                        style={{ width: `${filledPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Action CTA */}
                  <div className="mt-auto pt-1">
                    {joined ? (
                      <div className="w-full h-12 rounded-xl bg-emerald-50 text-emerald-800 font-bold text-sm flex items-center justify-center gap-2 border border-emerald-200">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        REGISTERED
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isClosed}
                        onClick={() => onJoinClick(tournament)}
                        className={`w-full h-12 rounded-xl font-bold text-sm uppercase tracking-[0.06em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 ${
                          isClosed
                            ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                            : 'bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white'
                        }`}
                      >
                        {isClosed ? 'REGISTRATION CLOSED' : 'JOIN NOW'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

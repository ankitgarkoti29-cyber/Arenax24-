import { ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { CategoryArtwork } from './CategoryArtwork';
import { CategoryIcon } from './CategoryIcon';
import { getActiveSortedCategories } from '../utils/tournamentLogic';
import type { Tournament, TournamentCategory } from '../types/tournament';

interface GalleryViewProps {
  categories: TournamentCategory[];
  tournaments: Tournament[];
  onSelectCategory: (category: TournamentCategory) => void;
}

export function GalleryView({
  categories,
  tournaments,
  onSelectCategory,
}: GalleryViewProps) {
  const [search, setSearch] = useState('');

  const activeCategories = getActiveSortedCategories(categories);
  const filteredCategories = search.trim()
    ? activeCategories.filter((cat) =>
        cat.name.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : activeCategories;

  const liveMatchesCount = tournaments.filter((t) =>
    activeCategories.some((c) => c.id === t.categoryId) &&
    (t.status === 'OPEN' || t.status === 'FILLING_FAST' || t.status === 'LIVE'),
  ).length;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24 bg-white">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="font-display font-extrabold text-[34px] sm:text-[42px] leading-none tracking-[0.01em] text-zinc-950 uppercase">
            ALL TOURNAMENT
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 flex items-center gap-2">
            <span>{activeCategories.length} Game Modes</span>
            <span aria-hidden="true">·</span>
            <span className="text-blue-700 font-semibold">
              {liveMatchesCount} Active Matches
            </span>
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search category..."
            aria-label="Search tournament categories"
            className="w-full h-11 pl-9 pr-3 rounded-xl border border-zinc-300 bg-white text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors"
          />
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl border-[1.5px] border-zinc-200 p-10 text-center bg-white">
          <p className="font-display text-2xl font-bold uppercase text-zinc-900">
            No Matching Categories
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            Try a different search term or check Admin to activate categories.
          </p>
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors min-h-[44px]"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div
          className="grid grid-cols-2 gap-3 sm:gap-5"
          data-testid="category-grid"
        >
          {filteredCategories.map((category, index) => {
            const count = tournaments.filter(
              (t) => t.categoryId === category.id,
            ).length;
            const isOddLast =
              filteredCategories.length % 2 === 1 &&
              index === filteredCategories.length - 1;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`group text-left rounded-2xl border-[1.5px] border-zinc-900 bg-white overflow-hidden flex flex-col transition-transform duration-150 ease-out active:scale-[0.985] hover:border-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 ${
                  isOddLast ? 'col-span-2' : ''
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-zinc-900 ${
                    isOddLast
                      ? 'aspect-[16/7] sm:aspect-[21/7]'
                      : 'aspect-[4/3] sm:aspect-[16/10]'
                  }`}
                >
                  <CategoryArtwork
                    imageUrl={category.imageUrl}
                    artKey={category.artKey}
                    alt={category.name}
                    iconKey={category.iconKey}
                    className="w-full h-full transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/45 to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                </div>

                <div className="bg-white px-2.5 py-2.5 sm:px-4 sm:py-3.5 flex items-center justify-between gap-1.5 sm:gap-2 border-t border-zinc-900/10 min-h-[58px] flex-1">
                  <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                    <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <CategoryIcon
                        iconKey={category.iconKey}
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                      />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display font-extrabold text-[15px] sm:text-xl leading-[1.08] uppercase tracking-[0.015em] text-zinc-950 line-clamp-2">
                        {category.name}
                      </h2>
                      <p className="text-[11px] sm:text-xs text-zinc-500 leading-tight mt-0.5">
                        {count} {count === 1 ? 'Match' : 'Matches'}
                      </p>
                    </div>
                  </div>

                  <span
                    className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-zinc-950 group-hover:bg-blue-700 group-hover:text-white transition-colors shrink-0"
                    aria-hidden="true"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.5} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  CloudUpload,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { CategoryArtwork } from './CategoryArtwork';
import { CategoryIcon } from './CategoryIcon';
import { resizeImageToDataUrl } from '../utils/imageUpload';
import {
  formatINR,
  getAllSortedCategories,
  sanitizeId,
  slugifyCategory,
  validateCategoryForm,
  validateTournamentForm,
} from '../utils/tournamentLogic';
import {
  ICON_OPTIONS,
  type CategoryIconKey,
  type Tournament,
  type TournamentCategory,
  type TournamentStatus,
} from '../types/tournament';

const BUILTIN_ART_PRESETS: { label: string; imageUrl?: string; artKey?: string }[] = [
  { label: 'Survival Canyon', imageUrl: '/src/assets/images/cat_survival_1797738002227.jpg' },
  { label: 'Island Full Map', imageUrl: '/src/assets/images/cat_full_map_1797738001966.jpg' },
  { label: 'Iron Cage Duel', imageUrl: '/src/assets/images/cat_lone_wolf_1797738004028.jpg' },
  { label: 'Sniper Headshot', imageUrl: '/src/assets/images/cat_lw_headshot_1797738002049.jpg' },
  { label: 'Squad Plaza', imageUrl: '/src/assets/images/cat_clash_squad_1797738002338.jpg' },
  { label: 'Night Ops', imageUrl: '/src/assets/images/cat_night_mode_1797738004889.jpg' },
  { label: 'Crimson Reticle', artKey: 'svg_cs_hs' },
  { label: 'Golden Crown', artKey: 'svg_lw_special' },
  { label: 'Lightning Cage', artKey: 'svg_lw_challenge' },
  { label: 'Emerald Squad', artKey: 'svg_cs_special' },
  { label: 'Diamond Lock', artKey: 'svg_cs_headshot_pro' },
];

interface AdminViewProps {
  categories: TournamentCategory[];
  tournaments: Tournament[];
  userEmail: string | null;
  isAdminUser: boolean;
  cloudSynced: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onPublishSeedToCloud: () => Promise<void>;
  onSaveCategory: (category: TournamentCategory, isNew: boolean) => Promise<void>;
  onDeleteCategory: (categoryId: string) => Promise<void>;
  onReorderCategory: (categoryId: string, direction: 'up' | 'down') => Promise<void>;
  onToggleCategoryActive: (categoryId: string) => Promise<void>;
  onSaveTournament: (tournament: Tournament, isNew: boolean) => Promise<void>;
  onDeleteTournament: (tournamentId: string) => Promise<void>;
}

export function AdminView({
  categories,
  tournaments,
  userEmail,
  isAdminUser,
  cloudSynced,
  onSignIn,
  onSignOut,
  onPublishSeedToCloud,
  onSaveCategory,
  onDeleteCategory,
  onReorderCategory,
  onToggleCategoryActive,
  onSaveTournament,
  onDeleteTournament,
}: AdminViewProps) {
  const sortedCategories = getAllSortedCategories(categories);

  const [showCatForm, setShowCatForm] = useState(false);
  const [editingCat, setEditingCat] = useState<TournamentCategory | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState<CategoryIconKey>('swords');
  const [catImageUrl, setCatImageUrl] = useState('');
  const [catArtKey, setCatArtKey] = useState('');
  const [catActive, setCatActive] = useState(true);
  const [catError, setCatError] = useState<string | null>(null);

  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);

  // Tournament form state
  const [showTourneyFormFor, setShowTourneyFormFor] = useState<string | null>(null);
  const [editingTourney, setEditingTourney] = useState<Tournament | null>(null);
  const [tName, setTName] = useState('');
  const [tMap, setTMap] = useState('Bermuda');
  const [tMode, setTMode] = useState('Squad');
  const [tEntryFee, setTEntryFee] = useState('50');
  const [tPrizePool, setTPrizePool] = useState('1500');
  const [tTotalSlots, setTTotalSlots] = useState('16');
  const [tAvailSlots, setTAvailSlots] = useState('16');
  const [tMatchTime, setTMatchTime] = useState('Today, 8:00 PM');
  const [tStatus, setTStatus] = useState<TournamentStatus>('OPEN');
  const [tBannerUrl, setTBannerUrl] = useState('');
  const [tError, setTError] = useState<string | null>(null);

  const [syncBusy, setSyncBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function showNotice(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3200);
  }

  function openNewCategory() {
    setEditingCat(null);
    setCatName('');
    setCatIcon('trophy');
    setCatImageUrl('');
    setCatArtKey('svg_lw_challenge');
    setCatActive(true);
    setCatError(null);
    setShowCatForm(true);
  }

  function openEditCategory(cat: TournamentCategory) {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatIcon(cat.iconKey);
    setCatImageUrl(cat.imageUrl || '');
    setCatArtKey(cat.artKey || '');
    setCatActive(cat.isActive);
    setCatError(null);
    setShowCatForm(true);
  }

  async function handleCatImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCatError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setCatImageUrl(dataUrl);
      setCatArtKey('');
    } catch (err) {
      setCatError(err instanceof Error ? err.message : 'Upload failed.');
    }
  }

  async function handleTourneyImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setTError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setTBannerUrl(dataUrl);
    } catch (err) {
      setTError(err instanceof Error ? err.message : 'Upload failed.');
    }
  }

  async function handleSubmitCategory(e: FormEvent) {
    e.preventDefault();
    setCatError(null);

    const err = validateCategoryForm({ name: catName, imageUrl: catImageUrl });
    if (err) {
      setCatError(err);
      return;
    }

    const cleanName = catName.trim().toUpperCase();
    const slug = slugifyCategory(cleanName);
    const id = editingCat ? editingCat.id : `${sanitizeId(slug)}-${Date.now().toString(36)}`;
    const order = editingCat ? editingCat.order : sortedCategories.length + 1;

    const payload: TournamentCategory = {
      id,
      name: cleanName,
      slug,
      iconKey: catIcon,
      ...(catImageUrl ? { imageUrl: catImageUrl } : {}),
      ...(catArtKey ? { artKey: catArtKey } : {}),
      order,
      isActive: catActive,
    };

    try {
      await onSaveCategory(payload, !editingCat);
      setShowCatForm(false);
      showNotice(editingCat ? `Updated ${cleanName}.` : `Added ${cleanName} to gallery.`);
    } catch (saveErr) {
      setCatError(saveErr instanceof Error ? saveErr.message : 'Could not save category.');
    }
  }

  function openNewTournament(categoryId: string) {
    setEditingTourney(null);
    setShowTourneyFormFor(categoryId);
    setTName('');
    setTMap('Bermuda');
    setTMode('Squad');
    setTEntryFee('50');
    setTPrizePool('1500');
    setTTotalSlots('16');
    setTAvailSlots('16');
    setTMatchTime('Today, 8:00 PM');
    setTStatus('OPEN');
    setTBannerUrl('');
    setTError(null);
  }

  function openEditTournament(t: Tournament) {
    setEditingTourney(t);
    setShowTourneyFormFor(t.categoryId);
    setTName(t.name);
    setTMap(t.mapName);
    setTMode(t.modeLabel);
    setTEntryFee(String(t.entryFee));
    setTPrizePool(String(t.prizePool));
    setTTotalSlots(String(t.totalSlots));
    setTAvailSlots(String(t.availableSlots));
    setTMatchTime(t.matchTime);
    setTStatus(t.status);
    setTBannerUrl(t.bannerUrl || '');
    setTError(null);
  }

  async function handleSubmitTournament(e: FormEvent) {
    e.preventDefault();
    if (!showTourneyFormFor) return;
    setTError(null);

    const parsed = {
      name: tName.trim(),
      mapName: tMap.trim(),
      modeLabel: tMode.trim(),
      entryFee: Number(tEntryFee),
      prizePool: Number(tPrizePool),
      totalSlots: Number(tTotalSlots),
      availableSlots: Number(tAvailSlots),
      matchTime: tMatchTime.trim(),
    };

    const err = validateTournamentForm(parsed);
    if (err) {
      setTError(err);
      return;
    }

    const parentCat = categories.find((c) => c.id === showTourneyFormFor);
    const id = editingTourney
      ? editingTourney.id
      : `${sanitizeId(showTourneyFormFor)}-${Date.now().toString(36)}`;

    const payload: Tournament = {
      id,
      categoryId: showTourneyFormFor,
      ...parsed,
      status: tStatus,
      ...(tBannerUrl
        ? { bannerUrl: tBannerUrl }
        : parentCat?.imageUrl
          ? { bannerUrl: parentCat.imageUrl }
          : {}),
      ...(parentCat?.artKey && !tBannerUrl ? { artKey: parentCat.artKey } : {}),
    };

    try {
      await onSaveTournament(payload, !editingTourney);
      setShowTourneyFormFor(null);
      setEditingTourney(null);
      showNotice(editingTourney ? `Updated ${payload.name}.` : `Added ${payload.name}.`);
    } catch (saveErr) {
      setTError(saveErr instanceof Error ? saveErr.message : 'Could not save tournament.');
    }
  }

  async function handlePublishCloud() {
    setSyncBusy(true);
    try {
      await onPublishSeedToCloud();
      showNotice('Published catalog to Cloud Firestore.');
    } catch (err) {
      showNotice(err instanceof Error ? err.message : 'Cloud sync failed.');
    } finally {
      setSyncBusy(false);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24 bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="font-display font-extrabold text-[34px] sm:text-[42px] leading-none tracking-[0.015em] text-zinc-950 uppercase">
            ADMIN CONTROL
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1.5">
            {sortedCategories.length} Categories · {tournaments.length} Tournaments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {userEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              className="h-10 px-3.5 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="h-10 px-3.5 rounded-xl border border-zinc-900 bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 inline-flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              Sign in as Admin
            </button>
          )}

          <button
            type="button"
            onClick={openNewCategory}
            className="h-10 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Category
          </button>
        </div>
      </div>

      {/* Sync / Auth Notice */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-zinc-700">
        <span>
          {isAdminUser && cloudSynced
            ? `Synced with Cloud Firestore as ${userEmail}.`
            : userEmail
              ? `Signed in as ${userEmail}. Edits stay on this device until verified as Admin.`
              : 'Edits appear immediately in the player gallery and persist locally. Sign in as Admin to sync to Cloud Firestore.'}
        </span>
        {isAdminUser && !cloudSynced && (
          <button
            type="button"
            disabled={syncBusy}
            onClick={handlePublishCloud}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 text-white font-semibold hover:bg-zinc-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
            {syncBusy ? 'Publishing...' : 'Publish Catalog to Cloud'}
          </button>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="mb-4 rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-sm font-medium text-blue-900"
        >
          {notice}
        </div>
      )}

      {/* Category Management List */}
      <div className="space-y-3" data-testid="admin-category-list">
        {sortedCategories.map((cat, idx) => {
          const catTournaments = tournaments.filter((t) => t.categoryId === cat.id);
          const isExpanded = expandedCatId === cat.id;

          return (
            <div
              key={cat.id}
              className="rounded-2xl border-[1.5px] border-zinc-900 bg-white overflow-hidden"
            >
              <div className="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                {/* Thumbnail & Name */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-20 h-14 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-200 shrink-0">
                    <CategoryArtwork
                      imageUrl={cat.imageUrl}
                      artKey={cat.artKey}
                      alt={cat.name}
                      iconKey={cat.iconKey}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-700 shrink-0">
                        <CategoryIcon iconKey={cat.iconKey} className="w-4 h-4" />
                      </span>
                      <h2 className="font-display font-extrabold text-xl leading-tight uppercase text-zinc-950 truncate">
                        {cat.name}
                      </h2>
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Order #{cat.order} · {catTournaments.length}{' '}
                      {catTournaments.length === 1 ? 'tournament' : 'tournaments'} ·{' '}
                      <span
                        className={
                          cat.isActive
                            ? 'text-emerald-700 font-semibold'
                            : 'text-zinc-500 font-semibold'
                        }
                      >
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onReorderCategory(cat.id, 'up')}
                    aria-label={`Move ${cat.name} up`}
                    className="w-9 h-9 rounded-lg border border-zinc-300 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-35"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedCategories.length - 1}
                    onClick={() => onReorderCategory(cat.id, 'down')}
                    aria-label={`Move ${cat.name} down`}
                    className="w-9 h-9 rounded-lg border border-zinc-300 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-35"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCategoryActive(cat.id)}
                    aria-label={
                      cat.isActive ? `Deactivate ${cat.name}` : `Activate ${cat.name}`
                    }
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
                      cat.isActive
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'border-zinc-300 bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                    }`}
                  >
                    {cat.isActive ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditCategory(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="w-9 h-9 rounded-lg border border-zinc-300 flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {confirmDeleteCatId === cat.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteCategory(cat.id);
                          setConfirmDeleteCatId(null);
                          showNotice(`Deleted ${cat.name}.`);
                        }}
                        className="h-9 px-2.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCatId(null)}
                        className="h-9 px-2 rounded-lg border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCatId(cat.id)}
                      aria-label={`Delete ${cat.name}`}
                      className="w-9 h-9 rounded-lg border border-red-200 bg-red-50 flex items-center justify-center text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpandedCatId(isExpanded ? null : cat.id)}
                    aria-expanded={isExpanded}
                    className="h-9 px-3 rounded-lg bg-zinc-950 text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-zinc-800 whitespace-nowrap"
                  >
                    Matches
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expanded Tournaments inside Category */}
              {isExpanded && (
                <div className="border-t border-zinc-200 bg-zinc-50 p-3 sm:p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-zinc-700">
                      Tournaments in {cat.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => openNewTournament(cat.id)}
                      className="h-9 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add Tournament
                    </button>
                  </div>

                  {catTournaments.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-3">
                      No tournaments in this category yet. Click &ldquo;Add Tournament&rdquo; to create one.
                    </p>
                  ) : (
                    <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-xl bg-white overflow-hidden">
                      {catTournaments.map((t) => (
                        <div
                          key={t.id}
                          className="p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-zinc-950 truncate">
                              {t.name}
                            </p>
                            <p className="text-xs text-zinc-500 mt-0.5 font-mono-num">
                              Fee {formatINR(t.entryFee)} · Prize {formatINR(t.prizePool)} ·{' '}
                              {t.availableSlots}/{t.totalSlots} slots · {t.matchTime}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditTournament(t)}
                              aria-label={`Edit ${t.name}`}
                              className="w-9 h-9 rounded-lg border border-zinc-300 flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteTournament(t.id);
                                showNotice(`Removed ${t.name}.`);
                              }}
                              aria-label={`Delete ${t.name}`}
                              className="w-9 h-9 rounded-lg border border-red-200 bg-red-50 flex items-center justify-center text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add/Edit Category Modal */}
      {showCatForm && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cat-form-title"
        >
          <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl border-t-[1.5px] sm:border-[1.5px] border-zinc-900">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2
                id="cat-form-title"
                className="font-display font-extrabold text-2xl uppercase text-zinc-950"
              >
                {editingCat ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                type="button"
                onClick={() => setShowCatForm(false)}
                aria-label="Close category form"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitCategory} className="p-5 space-y-4">
              {/* Preview */}
              <div className="rounded-xl border border-zinc-900 overflow-hidden">
                <div className="h-32 bg-zinc-900">
                  <CategoryArtwork
                    imageUrl={catImageUrl || undefined}
                    artKey={!catImageUrl ? catArtKey : undefined}
                    alt={catName || 'Category Preview'}
                    iconKey={catIcon}
                    className="w-full h-full"
                  />
                </div>
                <div className="bg-white px-3 py-2 flex items-center gap-2 border-t border-zinc-200">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                    <CategoryIcon iconKey={catIcon} className="w-4 h-4" />
                  </span>
                  <span className="font-display font-extrabold text-lg uppercase text-zinc-950">
                    {catName.trim() || 'CATEGORY NAME'}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="cat-name-input"
                  className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1.5"
                >
                  Category Name
                </label>
                <input
                  id="cat-name-input"
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. BERMUDA PRO SCRIMS"
                  required
                  className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm text-zinc-950 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1.5">
                  Upload Category Image
                </label>
                <label className="w-full h-11 px-4 rounded-xl border border-dashed border-zinc-400 hover:border-blue-700 bg-zinc-50 hover:bg-blue-50/40 text-sm font-semibold text-zinc-800 inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-blue-700" aria-hidden="true" />
                  <span>Choose Image File</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCatImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1.5">
                  Or Pick Preset Artwork
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {BUILTIN_ART_PRESETS.map((preset) => {
                    const selected =
                      (preset.imageUrl && catImageUrl === preset.imageUrl) ||
                      (!catImageUrl && preset.artKey && catArtKey === preset.artKey);
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setCatImageUrl(preset.imageUrl || '');
                          setCatArtKey(preset.artKey || '');
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          selected
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1.5">
                  Game-Mode Icon
                </p>
                <div className="grid grid-cols-6 sm:grid-cols-11 gap-1.5">
                  {ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setCatIcon(opt.key)}
                      aria-label={`Select ${opt.label} icon`}
                      className={`h-10 rounded-lg border flex items-center justify-center transition-colors ${
                        catIcon === opt.key
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                      }`}
                    >
                      <CategoryIcon iconKey={opt.key} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-zinc-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={catActive}
                  onChange={(e) => setCatActive(e.target.checked)}
                  className="w-4 h-4 accent-blue-700"
                />
                Active (visible in player gallery)
              </label>

              {catError && (
                <p className="text-xs font-semibold text-red-700" role="alert">
                  {catError}
                </p>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCatForm(false)}
                  className="flex-1 h-12 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[1.5] h-12 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold uppercase tracking-wide"
                >
                  {editingCat ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Tournament Modal */}
      {showTourneyFormFor && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tourney-form-title"
        >
          <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl border-t-[1.5px] sm:border-[1.5px] border-zinc-900">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2
                id="tourney-form-title"
                className="font-display font-extrabold text-2xl uppercase text-zinc-950"
              >
                {editingTourney ? 'Edit Tournament' : 'Add Tournament'}
              </h2>
              <button
                type="button"
                onClick={() => setShowTourneyFormFor(null)}
                aria-label="Close tournament form"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTournament} className="p-5 space-y-3.5">
              <div>
                <label
                  htmlFor="t-name"
                  className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                >
                  Tournament Name
                </label>
                <input
                  id="t-name"
                  type="text"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  placeholder="e.g. Lone Wolf Showdown #12"
                  required
                  className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="t-map"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Map
                  </label>
                  <input
                    id="t-map"
                    type="text"
                    value={tMap}
                    onChange={(e) => setTMap(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="t-mode"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Format
                  </label>
                  <input
                    id="t-mode"
                    type="text"
                    value={tMode}
                    onChange={(e) => setTMode(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="t-fee"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Entry Fee (₹)
                  </label>
                  <input
                    id="t-fee"
                    type="number"
                    min="0"
                    value={tEntryFee}
                    onChange={(e) => setTEntryFee(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm font-mono-num focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="t-prize"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Prize Pool (₹)
                  </label>
                  <input
                    id="t-prize"
                    type="number"
                    min="0"
                    value={tPrizePool}
                    onChange={(e) => setTPrizePool(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm font-mono-num focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="t-total"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Total Slots
                  </label>
                  <input
                    id="t-total"
                    type="number"
                    min="2"
                    value={tTotalSlots}
                    onChange={(e) => setTTotalSlots(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm font-mono-num focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="t-avail"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Available Slots
                  </label>
                  <input
                    id="t-avail"
                    type="number"
                    min="0"
                    value={tAvailSlots}
                    onChange={(e) => setTAvailSlots(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm font-mono-num focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="t-time"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Match Timing
                  </label>
                  <input
                    id="t-time"
                    type="text"
                    value={tMatchTime}
                    onChange={(e) => setTMatchTime(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="t-status"
                    className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="t-status"
                    value={tStatus}
                    onChange={(e) => setTStatus(e.target.value as TournamentStatus)}
                    className="w-full h-11 px-3 rounded-xl border border-zinc-300 bg-white text-sm focus:outline-none focus:border-blue-700"
                  >
                    <option value="OPEN">Open</option>
                    <option value="FILLING_FAST">Filling Fast</option>
                    <option value="LIVE">Live Now</option>
                    <option value="CLOSED">Closed</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-700 mb-1">
                  Optional Custom Banner
                </label>
                <label className="w-full h-10 px-4 rounded-xl border border-dashed border-zinc-400 hover:border-blue-700 bg-zinc-50 text-xs font-semibold text-zinc-800 inline-flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4 text-blue-700" aria-hidden="true" />
                  <span>Upload Banner Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleTourneyImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {tError && (
                <p className="text-xs font-semibold text-red-700" role="alert">
                  {tError}
                </p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTourneyFormFor(null)}
                  className="flex-1 h-12 rounded-xl border border-zinc-300 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[1.5] h-12 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold uppercase tracking-wide"
                >
                  {editingTourney ? 'Save Match' : 'Add Match'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

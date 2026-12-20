import {
  FIELD_LIMITS,
  type Tournament,
  type TournamentCategory,
  type TournamentStatus,
} from '../types/tournament';

export function slugifyCategory(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned.slice(0, FIELD_LIMITS.categorySlugMax) || 'custom-mode';
}

export function sanitizeId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned.slice(0, 64) || `item-${Date.now()}`;
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `₹${safe.toLocaleString('en-IN', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getActiveSortedCategories(
  categories: TournamentCategory[],
): TournamentCategory[] {
  return [...categories]
    .filter((cat) => cat.isActive)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export function getAllSortedCategories(
  categories: TournamentCategory[],
): TournamentCategory[] {
  return [...categories].sort(
    (a, b) => a.order - b.order || a.name.localeCompare(b.name),
  );
}

export function reorderCategories(
  categories: TournamentCategory[],
  categoryId: string,
  direction: 'up' | 'down',
): TournamentCategory[] {
  const sorted = getAllSortedCategories(categories);
  const idx = sorted.findIndex((c) => c.id === categoryId);
  if (idx === -1) return sorted;

  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return sorted;

  const next = [...sorted];
  const temp = next[idx];
  next[idx] = next[swapIdx];
  next[swapIdx] = temp;

  return next.map((item, position) => ({
    ...item,
    order: position + 1,
  }));
}

export function filterTournaments(
  tournaments: Tournament[],
  categoryId: string,
  statusFilter: 'ALL' | TournamentStatus,
  searchQuery: string,
): Tournament[] {
  const q = searchQuery.trim().toLowerCase();
  return tournaments.filter((t) => {
    if (t.categoryId !== categoryId) return false;
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.mapName.toLowerCase().includes(q) ||
      t.modeLabel.toLowerCase().includes(q)
    );
  });
}

export function getSlotsFilledPercent(
  totalSlots: number,
  availableSlots: number,
): number {
  if (totalSlots <= 0) return 100;
  const filled = Math.max(0, Math.min(totalSlots, totalSlots - availableSlots));
  return Math.round((filled / totalSlots) * 100);
}

export function getStatusLabel(status: TournamentStatus): string {
  switch (status) {
    case 'OPEN':
      return 'Open';
    case 'FILLING_FAST':
      return 'Filling Fast';
    case 'LIVE':
      return 'Live Now';
    case 'CLOSED':
      return 'Closed';
    case 'COMPLETED':
      return 'Completed';
  }
}

export function deriveStatusAfterJoin(
  currentStatus: TournamentStatus,
  totalSlots: number,
  newAvailableSlots: number,
): TournamentStatus {
  if (currentStatus === 'LIVE' || currentStatus === 'COMPLETED') {
    return currentStatus;
  }
  if (newAvailableSlots <= 0) {
    return 'CLOSED';
  }
  const ratio = totalSlots > 0 ? newAvailableSlots / totalSlots : 0;
  if (ratio <= 0.25) {
    return 'FILLING_FAST';
  }
  return 'OPEN';
}

export function canJoinTournament(
  tournament: Tournament,
  walletBalance: number,
  alreadyJoined: boolean,
): { ok: boolean; reason?: string } {
  if (alreadyJoined) {
    return { ok: false, reason: 'Already registered' };
  }
  if (tournament.status === 'CLOSED' || tournament.status === 'COMPLETED') {
    return { ok: false, reason: 'Registration closed' };
  }
  if (tournament.availableSlots <= 0) {
    return { ok: false, reason: 'No slots available' };
  }
  if (walletBalance < tournament.entryFee) {
    return { ok: false, reason: 'Insufficient wallet balance' };
  }
  return { ok: true };
}

export function validateCategoryForm(input: {
  name: string;
  imageUrl?: string;
}): string | null {
  const trimmed = input.name.trim();
  if (trimmed.length < FIELD_LIMITS.categoryNameMin) {
    return `Category name must be at least ${FIELD_LIMITS.categoryNameMin} characters.`;
  }
  if (trimmed.length > FIELD_LIMITS.categoryNameMax) {
    return `Category name must be ${FIELD_LIMITS.categoryNameMax} characters or fewer.`;
  }
  if (
    input.imageUrl &&
    input.imageUrl.length > FIELD_LIMITS.imageDataMaxChars
  ) {
    return 'Uploaded image is too large. Please pick a smaller image.';
  }
  return null;
}

export function validateTournamentForm(input: {
  name: string;
  mapName: string;
  modeLabel: string;
  entryFee: number;
  prizePool: number;
  totalSlots: number;
  availableSlots: number;
  matchTime: string;
}): string | null {
  const name = input.name.trim();
  if (name.length < FIELD_LIMITS.tournamentNameMin) {
    return `Tournament name must be at least ${FIELD_LIMITS.tournamentNameMin} characters.`;
  }
  if (name.length > FIELD_LIMITS.tournamentNameMax) {
    return `Tournament name must be ${FIELD_LIMITS.tournamentNameMax} characters or fewer.`;
  }
  if (!input.mapName.trim()) {
    return 'Please specify a map name.';
  }
  if (!input.modeLabel.trim()) {
    return 'Please specify a format (e.g., Solo, 1v1, 4v4).';
  }
  if (!Number.isFinite(input.entryFee) || input.entryFee < 0) {
    return 'Entry fee cannot be negative.';
  }
  if (!Number.isFinite(input.prizePool) || input.prizePool < 0) {
    return 'Prize pool cannot be negative.';
  }
  if (!Number.isFinite(input.totalSlots) || input.totalSlots < 2) {
    return 'Total slots must be at least 2.';
  }
  if (
    !Number.isFinite(input.availableSlots) ||
    input.availableSlots < 0 ||
    input.availableSlots > input.totalSlots
  ) {
    return 'Available slots must be between 0 and total slots.';
  }
  if (input.matchTime.trim().length < FIELD_LIMITS.matchTimeMin) {
    return 'Please enter a valid match timing.';
  }
  return null;
}

export function validateRegistrationInput(input: {
  ign: string;
  gameUid: string;
}): string | null {
  const ign = input.ign.trim();
  const uid = input.gameUid.trim();
  if (ign.length < FIELD_LIMITS.ignMin || ign.length > FIELD_LIMITS.ignMax) {
    return `In-game name must be ${FIELD_LIMITS.ignMin}–${FIELD_LIMITS.ignMax} characters.`;
  }
  if (!/^[0-9]{6,20}$/.test(uid)) {
    return 'Free Fire MAX UID must be 6–20 digits.';
  }
  return null;
}

export type CategoryIconKey =
  | 'crosshair'
  | 'map'
  | 'flame'
  | 'target'
  | 'shield'
  | 'swords'
  | 'crown'
  | 'zap'
  | 'trophy'
  | 'skull'
  | 'moon';

export type TournamentStatus =
  | 'OPEN'
  | 'FILLING_FAST'
  | 'LIVE'
  | 'CLOSED'
  | 'COMPLETED';

export type RegistrationStatus = 'REGISTERED' | 'CONFIRMED' | 'COMPLETED';

export type TransactionType = 'DEPOSIT' | 'ENTRY_FEE' | 'WINNING' | 'REFUND';

export type ActiveTab = 'tournaments' | 'matches' | 'wallet' | 'admin';

export interface TournamentCategory {
  id: string;
  name: string;
  slug: string;
  iconKey: CategoryIconKey;
  imageUrl?: string;
  artKey?: string;
  order: number;
  isActive: boolean;
  updatedAt?: string;
}

export interface Tournament {
  id: string;
  categoryId: string;
  name: string;
  bannerUrl?: string;
  artKey?: string;
  mapName: string;
  modeLabel: string;
  entryFee: number;
  prizePool: number;
  totalSlots: number;
  availableSlots: number;
  matchTime: string;
  status: TournamentStatus;
  updatedAt?: string;
}

export interface Registration {
  id: string;
  userId: string;
  tournamentId: string;
  categoryId: string;
  tournamentName: string;
  ign: string;
  gameUid: string;
  entryFee: number;
  prizePool: number;
  matchTime: string;
  status: RegistrationStatus;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  label: string;
  createdAt: string;
}

export const FIELD_LIMITS = {
  categoryNameMin: 2,
  categoryNameMax: 48,
  categorySlugMax: 64,
  tournamentNameMin: 3,
  tournamentNameMax: 80,
  mapNameMax: 40,
  modeLabelMax: 24,
  matchTimeMin: 3,
  matchTimeMax: 64,
  ignMin: 2,
  ignMax: 32,
  gameUidMin: 6,
  gameUidMax: 20,
  imageDataMaxChars: 180000,
} as const;

export const ICON_OPTIONS: { key: CategoryIconKey; label: string }[] = [
  { key: 'flame', label: 'Flame' },
  { key: 'map', label: 'Map' },
  { key: 'swords', label: 'Swords' },
  { key: 'target', label: 'Target' },
  { key: 'shield', label: 'Shield' },
  { key: 'crosshair', label: 'Crosshair' },
  { key: 'crown', label: 'Crown' },
  { key: 'zap', label: 'Lightning' },
  { key: 'trophy', label: 'Trophy' },
  { key: 'skull', label: 'Skull' },
  { key: 'moon', label: 'Moon' },
];

export const ADMIN_EMAIL = 'ankitgarkoti29@gmail.com';

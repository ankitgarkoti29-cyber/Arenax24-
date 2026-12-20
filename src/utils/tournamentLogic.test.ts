import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canJoinTournament,
  deriveStatusAfterJoin,
  filterTournaments,
  formatINR,
  getActiveSortedCategories,
  getSlotsFilledPercent,
  reorderCategories,
  slugifyCategory,
  validateCategoryForm,
  validateRegistrationInput,
  validateTournamentForm,
} from './tournamentLogic';
import type { Tournament, TournamentCategory } from '../types/tournament';

const mockCategories: TournamentCategory[] = [
  { id: 'c3', name: 'LONE WOLF', slug: 'lone-wolf', iconKey: 'swords', order: 3, isActive: true },
  { id: 'c1', name: 'SURVIVAL', slug: 'survival', iconKey: 'flame', order: 1, isActive: true },
  { id: 'c2', name: 'FULL MAP', slug: 'full-map', iconKey: 'map', order: 2, isActive: false },
];

const mockTournaments: Tournament[] = [
  {
    id: 't1',
    categoryId: 'c3',
    name: 'Lone Wolf Night Clash',
    mapName: 'Iron Cage',
    modeLabel: '1v1',
    entryFee: 50,
    prizePool: 500,
    totalSlots: 16,
    availableSlots: 4,
    matchTime: 'Today, 8:00 PM',
    status: 'OPEN',
  },
  {
    id: 't2',
    categoryId: 'c3',
    name: 'Lone Wolf Full Lobby',
    mapName: 'Iron Cage',
    modeLabel: '1v1',
    entryFee: 100,
    prizePool: 1200,
    totalSlots: 8,
    availableSlots: 0,
    matchTime: 'Today, 9:30 PM',
    status: 'CLOSED',
  },
];

test('slugifyCategory normalizes display names safely', () => {
  assert.equal(slugifyCategory('CLASH SQUAD SPECIAL!'), 'clash-squad-special');
  assert.equal(slugifyCategory('   '), 'custom-mode');
});

test('getActiveSortedCategories filters inactive and sorts by order', () => {
  const result = getActiveSortedCategories(mockCategories);
  assert.deepEqual(
    result.map((c) => c.id),
    ['c1', 'c3'],
  );
});

test('reorderCategories moves item up and renumbers sequentially', () => {
  const moved = reorderCategories(mockCategories, 'c3', 'up');
  assert.deepEqual(
    moved.map((c) => ({ id: c.id, order: c.order })),
    [
      { id: 'c1', order: 1 },
      { id: 'c3', order: 2 },
      { id: 'c2', order: 3 },
    ],
  );
});

test('filterTournaments filters by category, status, and query', () => {
  assert.equal(filterTournaments(mockTournaments, 'c3', 'ALL', '').length, 2);
  assert.equal(filterTournaments(mockTournaments, 'c3', 'OPEN', '').length, 1);
  assert.equal(filterTournaments(mockTournaments, 'c3', 'ALL', 'night').length, 1);
  assert.equal(filterTournaments(mockTournaments, 'c1', 'ALL', '').length, 0);
});

test('getSlotsFilledPercent handles boundaries cleanly', () => {
  assert.equal(getSlotsFilledPercent(16, 4), 75);
  assert.equal(getSlotsFilledPercent(16, 16), 0);
  assert.equal(getSlotsFilledPercent(16, 0), 100);
  assert.equal(getSlotsFilledPercent(0, 0), 100);
});

test('deriveStatusAfterJoin transitions to FILLING_FAST and CLOSED', () => {
  assert.equal(deriveStatusAfterJoin('OPEN', 10, 8), 'OPEN');
  assert.equal(deriveStatusAfterJoin('OPEN', 10, 2), 'FILLING_FAST');
  assert.equal(deriveStatusAfterJoin('FILLING_FAST', 10, 0), 'CLOSED');
});

test('canJoinTournament checks balance, slots, status, and duplicates', () => {
  assert.deepEqual(canJoinTournament(mockTournaments[0], 500, false), { ok: true });
  assert.equal(canJoinTournament(mockTournaments[0], 20, false).ok, false);
  assert.equal(canJoinTournament(mockTournaments[0], 500, true).ok, false);
  assert.equal(canJoinTournament(mockTournaments[1], 500, false).ok, false);
});

test('form validators reject invalid category, tournament, and registration inputs', () => {
  assert.ok(validateCategoryForm({ name: 'A' }));
  assert.equal(validateCategoryForm({ name: 'PRO SCRIMS' }), null);

  assert.ok(
    validateTournamentForm({
      name: 'Cup',
      mapName: 'Bermuda',
      modeLabel: 'Squad',
      entryFee: -10,
      prizePool: 1000,
      totalSlots: 48,
      availableSlots: 10,
      matchTime: 'Today 7 PM',
    }),
  );
  assert.equal(
    validateTournamentForm({
      name: 'Bermuda Pro Cup',
      mapName: 'Bermuda',
      modeLabel: 'Squad',
      entryFee: 50,
      prizePool: 5000,
      totalSlots: 48,
      availableSlots: 10,
      matchTime: 'Today 7 PM',
    }),
    null,
  );

  assert.ok(validateRegistrationInput({ ign: 'X', gameUid: '12345678' }));
  assert.ok(validateRegistrationInput({ ign: 'Viper', gameUid: 'abc123' }));
  assert.equal(validateRegistrationInput({ ign: 'ViperFF', gameUid: '123456789' }), null);
});

test('formatINR displays whole and decimal values accurately', () => {
  assert.equal(formatINR(1250), '₹1,250');
  assert.equal(formatINR(0), '₹0');
});

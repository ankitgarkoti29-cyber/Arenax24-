import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './firebase';
import { SEED_CATEGORIES, SEED_TOURNAMENTS } from './data/seedCatalog';
import {
  ADMIN_EMAIL,
  type ActiveTab,
  type Registration,
  type Tournament,
  type TournamentCategory,
  type WalletTransaction,
} from './types/tournament';
import {
  deriveStatusAfterJoin,
  reorderCategories,
} from './utils/tournamentLogic';
import { AdminView } from './components/AdminView';
import { CategoryDetailView } from './components/CategoryDetailView';
import { GalleryView } from './components/GalleryView';
import { BottomNav, TopHeader } from './components/HeaderAndNav';
import { JoinTournamentModal } from './components/JoinTournamentModal';
import { MatchesView } from './components/MatchesView';
import { WalletView } from './components/WalletView';

const STORAGE_KEYS = {
  categories: 'ffmax_categories_v1',
  tournaments: 'ffmax_tournaments_v1',
  registrations: 'ffmax_registrations_v1',
  wallet: 'ffmax_wallet_v1',
  winnings: 'ffmax_winnings_v1',
  transactions: 'ffmax_transactions_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tournaments');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [joinModalTournament, setJoinModalTournament] = useState<Tournament | null>(null);

  const [categories, setCategories] = useState<TournamentCategory[]>(() =>
    readStorage(STORAGE_KEYS.categories, SEED_CATEGORIES),
  );
  const [tournaments, setTournaments] = useState<Tournament[]>(() =>
    readStorage(STORAGE_KEYS.tournaments, SEED_TOURNAMENTS),
  );
  const [registrations, setRegistrations] = useState<Registration[]>(() =>
    readStorage(STORAGE_KEYS.registrations, []),
  );
  const [walletBalance, setWalletBalance] = useState<number>(() =>
    readStorage(STORAGE_KEYS.wallet, 1250),
  );
  const [winningsBalance, setWinningsBalance] = useState<number>(() =>
    readStorage(STORAGE_KEYS.winnings, 350),
  );
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() =>
    readStorage(STORAGE_KEYS.transactions, [
      {
        id: 'tx-welcome',
        type: 'DEPOSIT',
        amount: 900,
        label: 'Starter Wallet Deposit',
        createdAt: 'Initial balance',
      },
      {
        id: 'tx-win-seed',
        type: 'WINNING',
        amount: 350,
        label: 'Season Warmup Prize',
        createdAt: 'Initial winnings',
      },
    ]),
  );

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [cloudHasCatalog, setCloudHasCatalog] = useState(false);

  // Startup connection validation
  useEffect(() => {
    void testConnection();
  }, []);

  // Persist local state fallback so offline/guest journeys survive reloads
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.tournaments, JSON.stringify(tournaments));
  }, [tournaments]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.registrations, JSON.stringify(registrations));
  }, [registrations]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.wallet, JSON.stringify(walletBalance));
  }, [walletBalance]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.winnings, JSON.stringify(winningsBalance));
  }, [winningsBalance]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  }, [transactions]);

  // Auth readiness & admin check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified) {
        if (nextUser.email === ADMIN_EMAIL) {
          setIsAdminUser(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdminUser(adminDoc.exists() && adminDoc.data()?.enabled === true);
          } catch {
            setIsAdminUser(false);
          }
        }
      } else {
        setIsAdminUser(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Live Firestore catalog sync (only when auth is ready and user is signed in)
  useEffect(() => {
    if (!authReady || !user) return;

    const catsQuery = query(collection(db, 'categories'), limit(50));
    const unsubCats = onSnapshot(
      catsQuery,
      (snap) => {
        if (!snap.empty) {
          const items: TournamentCategory[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              slug: String(data.slug || d.id),
              iconKey: data.iconKey || 'crosshair',
              imageUrl: data.imageUrl || undefined,
              artKey: data.artKey || undefined,
              order: Number(data.order || 0),
              isActive: Boolean(data.isActive),
            };
          });
          setCategories(items);
          setCloudHasCatalog(true);
        } else {
          setCloudHasCatalog(false);
        }
      },
      (err) => {
        console.warn('Category sync skipped:', err.message);
      },
    );

    const tQuery = query(collection(db, 'tournaments'), limit(100));
    const unsubTourneys = onSnapshot(
      tQuery,
      (snap) => {
        if (!snap.empty) {
          const items: Tournament[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              categoryId: String(data.categoryId || ''),
              name: String(data.name || ''),
              bannerUrl: data.bannerUrl || undefined,
              artKey: data.artKey || undefined,
              mapName: String(data.mapName || 'Bermuda'),
              modeLabel: String(data.modeLabel || 'Squad'),
              entryFee: Number(data.entryFee || 0),
              prizePool: Number(data.prizePool || 0),
              totalSlots: Number(data.totalSlots || 16),
              availableSlots: Number(data.availableSlots || 0),
              matchTime: String(data.matchTime || ''),
              status: data.status || 'OPEN',
            };
          });
          setTournaments(items);
        }
      },
      (err) => {
        console.warn('Tournament sync skipped:', err.message);
      },
    );

    // Load owning user's registrations
    const regQuery = query(
      collection(db, 'registrations'),
      where('userId', '==', user.uid),
      limit(50),
    );
    const unsubRegs = onSnapshot(
      regQuery,
      (snap) => {
        if (!snap.empty) {
          setRegistrations(
            snap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                userId: String(data.userId),
                tournamentId: String(data.tournamentId),
                categoryId: String(data.categoryId),
                tournamentName: String(data.tournamentName),
                ign: String(data.ign),
                gameUid: String(data.gameUid),
                entryFee: Number(data.entryFee || 0),
                prizePool: Number(data.prizePool || 0),
                matchTime: String(data.matchTime || ''),
                status: data.status || 'REGISTERED',
                createdAt: new Date().toLocaleDateString(),
              };
            }),
          );
        }
      },
      (err) => {
        console.warn('Registration sync skipped:', err.message);
      },
    );

    // Load owning user's wallet profile once
    void (async () => {
      try {
        const uSnap = await getDoc(doc(db, 'users', user.uid));
        if (uSnap.exists()) {
          const data = uSnap.data();
          setWalletBalance(Number(data.walletBalance ?? walletBalance));
          setWinningsBalance(Number(data.winningsBalance ?? winningsBalance));
        }
      } catch (err) {
        console.warn('Profile read skipped:', err);
      }
    })();

    return () => {
      unsubCats();
      unsubTourneys();
      unsubRegs();
    };
  }, [authReady, user]);

  async function handleSignIn() {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google Sign-In failed:', err);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
  }

  async function handlePublishSeedToCloud() {
    if (!user || !isAdminUser) return;
    try {
      const catBatch = writeBatch(db);
      for (const cat of categories) {
        const catRef = doc(db, 'categories', cat.id);
        catBatch.set(catRef, {
          name: cat.name,
          slug: cat.slug,
          iconKey: cat.iconKey,
          ...(cat.imageUrl ? { imageUrl: cat.imageUrl } : {}),
          ...(cat.artKey ? { artKey: cat.artKey } : {}),
          order: cat.order,
          isActive: cat.isActive,
          updatedAt: serverTimestamp(),
        });
      }
      await catBatch.commit();

      const tBatch = writeBatch(db);
      for (const t of tournaments) {
        const tRef = doc(db, 'tournaments', t.id);
        tBatch.set(tRef, {
          categoryId: t.categoryId,
          name: t.name,
          ...(t.bannerUrl ? { bannerUrl: t.bannerUrl } : {}),
          ...(t.artKey ? { artKey: t.artKey } : {}),
          mapName: t.mapName,
          modeLabel: t.modeLabel,
          entryFee: t.entryFee,
          prizePool: t.prizePool,
          totalSlots: t.totalSlots,
          availableSlots: t.availableSlots,
          matchTime: t.matchTime,
          status: t.status,
          updatedAt: serverTimestamp(),
        });
      }
      await tBatch.commit();
      setCloudHasCatalog(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'categories');
    }
  }

  async function handleSaveCategory(cat: TournamentCategory, isNew: boolean) {
    setCategories((prev) =>
      isNew ? [...prev, cat] : prev.map((c) => (c.id === cat.id ? cat : c)),
    );

    if (user && isAdminUser && cloudHasCatalog) {
      const path = `categories/${cat.id}`;
      try {
        await setDoc(doc(db, 'categories', cat.id), {
          name: cat.name,
          slug: cat.slug,
          iconKey: cat.iconKey,
          ...(cat.imageUrl ? { imageUrl: cat.imageUrl } : {}),
          ...(cat.artKey ? { artKey: cat.artKey } : {}),
          order: cat.order,
          isActive: cat.isActive,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    }
  }

  async function handleDeleteCategory(categoryId: string) {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    setTournaments((prev) => prev.filter((t) => t.categoryId !== categoryId));
    if (selectedCategoryId === categoryId) {
      setSelectedCategoryId(null);
    }

    if (user && isAdminUser && cloudHasCatalog) {
      try {
        const linked = await getDocs(
          query(collection(db, 'tournaments'), where('categoryId', '==', categoryId), limit(50)),
        );
        const batch = writeBatch(db);
        linked.docs.forEach((d) => batch.delete(d.ref));
        batch.delete(doc(db, 'categories', categoryId));
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${categoryId}`);
      }
    }
  }

  async function handleReorderCategory(categoryId: string, direction: 'up' | 'down') {
    const next = reorderCategories(categories, categoryId, direction);
    setCategories(next);

    if (user && isAdminUser && cloudHasCatalog) {
      try {
        const batch = writeBatch(db);
        for (const cat of next) {
          batch.update(doc(db, 'categories', cat.id), {
            order: cat.order,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'categories');
      }
    }
  }

  async function handleToggleCategoryActive(categoryId: string) {
    const target = categories.find((c) => c.id === categoryId);
    if (!target) return;
    const nextActive = !target.isActive;
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, isActive: nextActive } : c)),
    );

    if (user && isAdminUser && cloudHasCatalog) {
      try {
        await updateDoc(doc(db, 'categories', categoryId), {
          isActive: nextActive,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `categories/${categoryId}`);
      }
    }
  }

  async function handleSaveTournament(t: Tournament, isNew: boolean) {
    setTournaments((prev) =>
      isNew ? [...prev, t] : prev.map((item) => (item.id === t.id ? t : item)),
    );

    if (user && isAdminUser && cloudHasCatalog) {
      try {
        await setDoc(doc(db, 'tournaments', t.id), {
          categoryId: t.categoryId,
          name: t.name,
          ...(t.bannerUrl ? { bannerUrl: t.bannerUrl } : {}),
          ...(t.artKey ? { artKey: t.artKey } : {}),
          mapName: t.mapName,
          modeLabel: t.modeLabel,
          entryFee: t.entryFee,
          prizePool: t.prizePool,
          totalSlots: t.totalSlots,
          availableSlots: t.availableSlots,
          matchTime: t.matchTime,
          status: t.status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `tournaments/${t.id}`);
      }
    }
  }

  async function handleDeleteTournament(tournamentId: string) {
    setTournaments((prev) => prev.filter((t) => t.id !== tournamentId));

    if (user && isAdminUser && cloudHasCatalog) {
      try {
        await deleteDoc(doc(db, 'tournaments', tournamentId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `tournaments/${tournamentId}`);
      }
    }
  }

  function handleAddFunds(amount: number) {
    const nextBalance = walletBalance + amount;
    const tx: WalletTransaction = {
      id: `tx-${Date.now().toString(36)}`,
      type: 'DEPOSIT',
      amount,
      label: 'Wallet Top-Up',
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setWalletBalance(nextBalance);
    setTransactions((prev) => [tx, ...prev]);

    if (user && user.emailVerified) {
      void (async () => {
        try {
          const batch = writeBatch(db);
          batch.set(
            doc(db, 'users', user.uid),
            {
              uid: user.uid,
              displayName: user.displayName || 'Player',
              walletBalance: nextBalance,
              winningsBalance,
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
          batch.set(doc(db, 'users', user.uid, 'transactions', tx.id), {
            userId: user.uid,
            type: 'DEPOSIT',
            amount,
            label: tx.label,
            createdAt: serverTimestamp(),
          });
          await batch.commit();
        } catch (err) {
          console.warn('Wallet cloud sync skipped:', err);
        }
      })();
    }
  }

  async function handleConfirmJoin(payload: { ign: string; gameUid: string }) {
    if (!joinModalTournament) return;
    const t = joinModalTournament;

    const newAvailable = Math.max(0, t.availableSlots - 1);
    const newStatus = deriveStatusAfterJoin(t.status, t.totalSlots, newAvailable);
    const newBalance = Math.max(0, walletBalance - t.entryFee);

    const reg: Registration = {
      id: `reg-${Date.now().toString(36)}`,
      userId: user?.uid || 'local-player',
      tournamentId: t.id,
      categoryId: t.categoryId,
      tournamentName: t.name,
      ign: payload.ign,
      gameUid: payload.gameUid,
      entryFee: t.entryFee,
      prizePool: t.prizePool,
      matchTime: t.matchTime,
      status: 'REGISTERED',
      createdAt: new Date().toLocaleDateString(),
    };

    const tx: WalletTransaction = {
      id: `tx-${Date.now().toString(36)}`,
      type: 'ENTRY_FEE',
      amount: t.entryFee,
      label: t.name,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setTournaments((prev) =>
      prev.map((item) =>
        item.id === t.id
          ? { ...item, availableSlots: newAvailable, status: newStatus }
          : item,
      ),
    );
    setRegistrations((prev) => [reg, ...prev]);
    setWalletBalance(newBalance);
    if (t.entryFee > 0) {
      setTransactions((prev) => [tx, ...prev]);
    }

    if (user && user.emailVerified && cloudHasCatalog) {
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'tournaments', t.id), {
          availableSlots: newAvailable,
          status: newStatus,
          updatedAt: serverTimestamp(),
        });
        batch.set(doc(db, 'registrations', reg.id), {
          userId: user.uid,
          tournamentId: t.id,
          categoryId: t.categoryId,
          tournamentName: t.name,
          ign: payload.ign,
          gameUid: payload.gameUid,
          entryFee: t.entryFee,
          prizePool: t.prizePool,
          matchTime: t.matchTime,
          status: 'REGISTERED',
          createdAt: serverTimestamp(),
        });
        batch.set(
          doc(db, 'users', user.uid),
          {
            uid: user.uid,
            displayName: user.displayName || 'Player',
            walletBalance: newBalance,
            winningsBalance,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `registrations/${reg.id}`);
      }
    }
  }

  const selectedCategory = selectedCategoryId
    ? categories.find((c) => c.id === selectedCategoryId) || null
    : null;

  return (
    <div className="min-h-screen bg-white text-zinc-950">
      <TopHeader
        walletBalance={walletBalance}
        onOpenWallet={() => {
          setSelectedCategoryId(null);
          setActiveTab('wallet');
        }}
        onGoHome={() => {
          setSelectedCategoryId(null);
          setActiveTab('tournaments');
        }}
      />

      {activeTab === 'tournaments' && !selectedCategory && (
        <GalleryView
          categories={categories}
          tournaments={tournaments}
          onSelectCategory={(cat) => {
            setSelectedCategoryId(cat.id);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        />
      )}

      {activeTab === 'tournaments' && selectedCategory && (
        <CategoryDetailView
          category={selectedCategory}
          tournaments={tournaments}
          registrations={registrations}
          onBack={() => {
            setSelectedCategoryId(null);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          onJoinClick={(tournament) => setJoinModalTournament(tournament)}
        />
      )}

      {activeTab === 'matches' && (
        <MatchesView
          registrations={registrations}
          onBrowseGallery={() => {
            setSelectedCategoryId(null);
            setActiveTab('tournaments');
          }}
        />
      )}

      {activeTab === 'wallet' && (
        <WalletView
          walletBalance={walletBalance}
          winningsBalance={winningsBalance}
          transactions={transactions}
          onAddFunds={handleAddFunds}
        />
      )}

      {activeTab === 'admin' && (
        <AdminView
          categories={categories}
          tournaments={tournaments}
          userEmail={user?.email || null}
          isAdminUser={isAdminUser}
          cloudSynced={cloudHasCatalog}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onPublishSeedToCloud={handlePublishSeedToCloud}
          onSaveCategory={handleSaveCategory}
          onDeleteCategory={handleDeleteCategory}
          onReorderCategory={handleReorderCategory}
          onToggleCategoryActive={handleToggleCategoryActive}
          onSaveTournament={handleSaveTournament}
          onDeleteTournament={handleDeleteTournament}
        />
      )}

      <BottomNav
        activeTab={activeTab}
        matchesCount={registrations.length}
        onSelectTab={(tab) => {
          if (tab === 'tournaments') {
            setSelectedCategoryId(null);
          }
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
      />

      {joinModalTournament && (
        <JoinTournamentModal
          tournament={joinModalTournament}
          walletBalance={walletBalance}
          alreadyJoined={registrations.some(
            (r) => r.tournamentId === joinModalTournament.id,
          )}
          onClose={() => setJoinModalTournament(null)}
          onConfirmJoin={handleConfirmJoin}
          onGoToWallet={() => {
            setSelectedCategoryId(null);
            setActiveTab('wallet');
          }}
        />
      )}
    </div>
  );
}

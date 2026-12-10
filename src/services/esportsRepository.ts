import { INITIAL_SEED_STATE, SUPPORTED_GAMES } from '../data/seedData';
import {
  GameId,
  PlatformState,
  PlayerAccount,
  Tournament,
  TournamentMode,
  TournamentRegistration,
  TournamentStatus,
  WalletTransaction,
} from '../types/esports';

const STORAGE_KEY = 'iahe_platform_state_v1';

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

export function loadPlatformState(): PlatformState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_STATE));
      return structuredClone(INITIAL_SEED_STATE);
    }
    const parsed = JSON.parse(raw) as PlatformState;
    if (!parsed.users || !parsed.tournaments) {
      throw new Error('Invalid state');
    }
    return parsed;
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_STATE));
    return structuredClone(INITIAL_SEED_STATE);
  }
}

export function savePlatformState(state: PlatformState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetPlatformState(): PlatformState {
  const fresh = structuredClone(INITIAL_SEED_STATE);
  savePlatformState(fresh);
  return fresh;
}

export function getPendingWithdrawalTotal(state: PlatformState, userId: string): number {
  return state.transactions
    .filter(
      (tx) =>
        tx.userId === userId &&
        tx.type === 'withdrawal' &&
        tx.status === 'pending_verification'
    )
    .reduce((sum, tx) => sum + tx.amount, 0);
}

export function signInAccount(
  state: PlatformState,
  identifier: string,
  password: string
): ActionResult<{ state: PlatformState; user: PlayerAccount }> {
  const clean = identifier.trim().toLowerCase();
  const user = state.users.find(
    (u) =>
      (u.email.toLowerCase() === clean ||
        u.phone === clean ||
        u.ign.toLowerCase() === clean) &&
      u.password === password
  );
  if (!user) {
    return { ok: false, message: 'Invalid credentials. Check email/IGN and password.' };
  }
  const nextState: PlatformState = { ...state, currentUserId: user.id };
  savePlatformState(nextState);
  return { ok: true, message: `Signed in as ${user.ign}.`, data: { state: nextState, user } };
}

export function signUpAccount(
  state: PlatformState,
  payload: {
    email: string;
    phone: string;
    password: string;
    ign: string;
    uid: string;
    favoriteGame: GameId;
  }
): ActionResult<{ state: PlatformState; user: PlayerAccount }> {
  const emailClean = payload.email.trim().toLowerCase();
  if (!emailClean || !payload.password || !payload.ign.trim() || !payload.uid.trim()) {
    return { ok: false, message: 'Please fill in all required player fields.' };
  }
  if (state.users.some((u) => u.email.toLowerCase() === emailClean)) {
    return { ok: false, message: 'An account with this email already exists.' };
  }
  if (state.users.some((u) => u.ign.toLowerCase() === payload.ign.trim().toLowerCase())) {
    return { ok: false, message: 'This In-Game Name (IGN) is already registered.' };
  }

  const newUser: PlayerAccount = {
    id: `usr_${Date.now()}`,
    email: emailClean,
    phone: payload.phone.trim(),
    password: payload.password,
    ign: payload.ign.trim(),
    uid: payload.uid.trim(),
    role: 'player',
    favoriteGame: payload.favoriteGame,
    animeCoins: 0,
    matchesPlayed: 0,
    wins: 0,
    createdAt: new Date().toISOString(),
  };

  const nextState: PlatformState = {
    ...state,
    users: [...state.users, newUser],
    currentUserId: newUser.id,
  };
  savePlatformState(nextState);
  return {
    ok: true,
    message: `Welcome ${newUser.ign}! Account created with 0 Anime Coins.`,
    data: { state: nextState, user: newUser },
  };
}

export function signOutAccount(state: PlatformState): PlatformState {
  const nextState: PlatformState = { ...state, currentUserId: null };
  savePlatformState(nextState);
  return nextState;
}

export function registerForTournament(
  state: PlatformState,
  payload: {
    tournamentId: string;
    userId: string;
    ign: string;
    gameUid: string;
    teamName?: string;
  }
): ActionResult<PlatformState> {
  const user = state.users.find((u) => u.id === payload.userId);
  const tournament = state.tournaments.find((t) => t.id === payload.tournamentId);

  if (!user || !tournament) {
    return { ok: false, message: 'Player or tournament record not found.' };
  }
  if (tournament.status === 'completed') {
    return { ok: false, message: 'This tournament has already concluded.' };
  }
  if (tournament.filledSlots >= tournament.maxSlots) {
    return { ok: false, message: 'All tournament slots are full.' };
  }
  const alreadyJoined = state.registrations.some(
    (r) => r.tournamentId === tournament.id && r.userId === user.id
  );
  if (alreadyJoined) {
    return { ok: false, message: 'You are already registered for this tournament.' };
  }

  const pendingOut = getPendingWithdrawalTotal(state, user.id);
  const spendableBalance = user.animeCoins - pendingOut;
  if (spendableBalance < tournament.entryFee) {
    return {
      ok: false,
      message: `Insufficient spendable Anime Coins. Need ${tournament.entryFee} AC (Available: ${spendableBalance} AC).`,
    };
  }

  const newReg: TournamentRegistration = {
    id: `reg_${Date.now()}`,
    tournamentId: tournament.id,
    tournamentTitle: tournament.title,
    gameName: tournament.gameName,
    mode: tournament.mode,
    userId: user.id,
    ign: payload.ign.trim(),
    gameUid: payload.gameUid.trim(),
    teamName: payload.teamName?.trim() || undefined,
    entryFeePaid: tournament.entryFee,
    registeredAt: new Date().toISOString(),
    status: 'registered',
  };

  const entryTx: WalletTransaction = {
    id: `tx_${Date.now()}`,
    userId: user.id,
    userIgn: user.ign,
    userEmail: user.email,
    type: 'tournament_entry',
    amount: tournament.entryFee,
    status: 'completed',
    note: `Entry fee · ${tournament.title}`,
    createdAt: new Date().toISOString(),
  };

  const nextState: PlatformState = {
    ...state,
    users: state.users.map((u) =>
      u.id === user.id
        ? {
            ...u,
            animeCoins: u.animeCoins - tournament.entryFee,
            matchesPlayed: u.matchesPlayed + 1,
          }
        : u
    ),
    tournaments: state.tournaments.map((t) =>
      t.id === tournament.id ? { ...t, filledSlots: t.filledSlots + 1 } : t
    ),
    registrations: [newReg, ...state.registrations],
    transactions: [entryTx, ...state.transactions],
  };

  savePlatformState(nextState);
  return { ok: true, message: `Slot confirmed for ${tournament.title}.`, data: nextState };
}

export function submitDepositRequest(
  state: PlatformState,
  payload: {
    userId: string;
    amount: number;
    method: string;
    referenceCode: string;
    note?: string;
  }
): ActionResult<PlatformState> {
  const user = state.users.find((u) => u.id === payload.userId);
  if (!user) return { ok: false, message: 'Sign in required.' };

  if (!Number.isFinite(payload.amount) || payload.amount < 50) {
    return { ok: false, message: 'Minimum deposit request is 50 Anime Coins (₹50).' };
  }
  const utr = payload.referenceCode.trim();
  if (utr.length < 6) {
    return { ok: false, message: 'Enter a valid UPI UTR / Transaction Reference ID (min 6 characters).' };
  }

  const duplicateUtr = state.transactions.some(
    (tx) =>
      tx.type === 'deposit' &&
      tx.referenceCode?.toLowerCase() === utr.toLowerCase()
  );
  if (duplicateUtr) {
    return { ok: false, message: 'This UTR / reference code has already been submitted.' };
  }

  const tx: WalletTransaction = {
    id: `tx_${Date.now()}`,
    userId: user.id,
    userIgn: user.ign,
    userEmail: user.email,
    type: 'deposit',
    amount: Math.floor(payload.amount),
    status: 'pending_verification',
    method: payload.method,
    referenceCode: utr,
    note: payload.note?.trim() || 'Deposit request submitted for manual UTR verification',
    createdAt: new Date().toISOString(),
  };

  const nextState: PlatformState = {
    ...state,
    transactions: [tx, ...state.transactions],
  };
  savePlatformState(nextState);

  return {
    ok: true,
    message:
      'Deposit request recorded as Pending Admin Verification. Coins will be credited only after UTR verification.',
    data: nextState,
  };
}

export function submitWithdrawalRequest(
  state: PlatformState,
  payload: {
    userId: string;
    amount: number;
    method: string;
    destinationUpi: string;
    note?: string;
  }
): ActionResult<PlatformState> {
  const user = state.users.find((u) => u.id === payload.userId);
  if (!user) return { ok: false, message: 'Sign in required.' };

  if (!Number.isFinite(payload.amount) || payload.amount < 100) {
    return { ok: false, message: 'Minimum withdrawal request is 100 Anime Coins.' };
  }

  const pendingTotal = getPendingWithdrawalTotal(state, user.id);
  const available = user.animeCoins - pendingTotal;
  if (payload.amount > available) {
    return {
      ok: false,
      message: `Insufficient available balance (${available} AC available after pending withdrawals).`,
    };
  }

  const upi = payload.destinationUpi.trim();
  if (!upi.includes('@') && upi.length < 6) {
    return { ok: false, message: 'Enter a valid UPI ID (e.g. name@okaxis) or payout handle.' };
  }

  const tx: WalletTransaction = {
    id: `tx_${Date.now()}`,
    userId: user.id,
    userIgn: user.ign,
    userEmail: user.email,
    type: 'withdrawal',
    amount: Math.floor(payload.amount),
    status: 'pending_verification',
    method: payload.method,
    referenceCode: upi,
    note: payload.note?.trim() || 'Withdrawal request awaiting Super Admin payout review',
    createdAt: new Date().toISOString(),
  };

  const nextState: PlatformState = {
    ...state,
    transactions: [tx, ...state.transactions],
  };
  savePlatformState(nextState);

  return {
    ok: true,
    message:
      'Withdrawal request submitted for Admin review. Payout is processed manually after verification.',
    data: nextState,
  };
}

export function reviewWalletRequest(
  state: PlatformState,
  payload: {
    transactionId: string;
    decision: 'approved' | 'rejected';
    adminIgn: string;
    reviewNote?: string;
  }
): ActionResult<PlatformState> {
  const tx = state.transactions.find((t) => t.id === payload.transactionId);
  if (!tx) return { ok: false, message: 'Transaction not found.' };
  if (tx.status !== 'pending_verification') {
    return { ok: false, message: 'This request has already been processed.' };
  }

  const targetUser = state.users.find((u) => u.id === tx.userId);
  if (!targetUser) return { ok: false, message: 'User account not found.' };

  if (payload.decision === 'approved' && tx.type === 'withdrawal' && targetUser.animeCoins < tx.amount) {
    return { ok: false, message: 'Player no longer has enough Anime Coins to fulfill this withdrawal.' };
  }

  const updatedUsers = state.users.map((u) => {
    if (u.id !== tx.userId) return u;
    if (payload.decision === 'approved') {
      if (tx.type === 'deposit') {
        return { ...u, animeCoins: u.animeCoins + tx.amount };
      }
      if (tx.type === 'withdrawal') {
        return { ...u, animeCoins: Math.max(0, u.animeCoins - tx.amount) };
      }
    }
    return u;
  });

  const updatedTransactions = state.transactions.map((t) =>
    t.id === tx.id
      ? {
          ...t,
          status: payload.decision,
          note: payload.reviewNote?.trim() || t.note,
          reviewedAt: new Date().toISOString(),
          reviewedBy: payload.adminIgn,
        }
      : t
  );

  const nextState: PlatformState = {
    ...state,
    users: updatedUsers,
    transactions: updatedTransactions,
  };
  savePlatformState(nextState);

  return {
    ok: true,
    message:
      payload.decision === 'approved'
        ? `${tx.type === 'deposit' ? 'Deposit' : 'Withdrawal'} of ${tx.amount} AC approved.`
        : `Request marked as rejected.`,
    data: nextState,
  };
}

export function adminAdjustCoins(
  state: PlatformState,
  payload: {
    targetUserId: string;
    operation: 'credit' | 'debit';
    amount: number;
    reason: string;
    adminIgn: string;
  }
): ActionResult<PlatformState> {
  const target = state.users.find((u) => u.id === payload.targetUserId);
  if (!target) return { ok: false, message: 'Target player not found.' };
  if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
    return { ok: false, message: 'Enter a positive Anime Coin amount.' };
  }
  const cleanAmount = Math.floor(payload.amount);
  if (payload.operation === 'debit' && target.animeCoins < cleanAmount) {
    return { ok: false, message: `${target.ign} only has ${target.animeCoins} AC.` };
  }

  const tx: WalletTransaction = {
    id: `tx_${Date.now()}`,
    userId: target.id,
    userIgn: target.ign,
    userEmail: target.email,
    type: payload.operation === 'credit' ? 'admin_credit' : 'admin_debit',
    amount: cleanAmount,
    status: 'completed',
    note: payload.reason.trim() || `Manual ${payload.operation} by Super Admin`,
    createdAt: new Date().toISOString(),
    reviewedAt: new Date().toISOString(),
    reviewedBy: payload.adminIgn,
  };

  const nextState: PlatformState = {
    ...state,
    users: state.users.map((u) =>
      u.id === target.id
        ? {
            ...u,
            animeCoins:
              payload.operation === 'credit'
                ? u.animeCoins + cleanAmount
                : u.animeCoins - cleanAmount,
          }
        : u
    ),
    transactions: [tx, ...state.transactions],
  };
  savePlatformState(nextState);
  return {
    ok: true,
    message: `${payload.operation === 'credit' ? 'Credited' : 'Debited'} ${cleanAmount} AC for ${target.ign}.`,
    data: nextState,
  };
}

export function createAdminTournament(
  state: PlatformState,
  payload: {
    title: string;
    gameId: GameId;
    mode: TournamentMode;
    map: string;
    entryFee: number;
    prizePool: number;
    perKillReward: number;
    maxSlots: number;
    startTime: string;
    roomId?: string;
    roomPassword?: string;
    rulesText: string;
  }
): ActionResult<PlatformState> {
  const game = SUPPORTED_GAMES.find((g) => g.id === payload.gameId);
  if (!game) return { ok: false, message: 'Invalid game selected.' };
  if (!payload.title.trim()) return { ok: false, message: 'Tournament title is required.' };

  const newTournament: Tournament = {
    id: `trn_${Date.now()}`,
    title: payload.title.trim(),
    gameId: game.id,
    gameName: game.name,
    mode: payload.mode,
    map: payload.map.trim() || 'Competitive Map',
    entryFee: Math.max(0, Math.floor(payload.entryFee)),
    prizePool: Math.max(0, Math.floor(payload.prizePool)),
    perKillReward: Math.max(0, Math.floor(payload.perKillReward)),
    maxSlots: Math.max(2, Math.floor(payload.maxSlots)),
    filledSlots: 0,
    startTime: payload.startTime || new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    status: 'upcoming',
    roomId: payload.roomId?.trim() || undefined,
    roomPassword: payload.roomPassword?.trim() || undefined,
    rules: payload.rulesText
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean),
    bannerUrl: game.imageUrl,
    createdAt: new Date().toISOString(),
  };

  const nextState: PlatformState = {
    ...state,
    tournaments: [newTournament, ...state.tournaments],
  };
  savePlatformState(nextState);
  return { ok: true, message: `Tournament "${newTournament.title}" published.`, data: nextState };
}

export function updateTournamentAdmin(
  state: PlatformState,
  tournamentId: string,
  updates: Partial<Pick<Tournament, 'status' | 'roomId' | 'roomPassword' | 'winnerIgn'>>
): ActionResult<PlatformState> {
  const nextState: PlatformState = {
    ...state,
    tournaments: state.tournaments.map((t) =>
      t.id === tournamentId ? { ...t, ...updates } : t
    ),
  };
  savePlatformState(nextState);
  return { ok: true, message: 'Tournament updated.', data: nextState };
}

export function deleteTournamentAdmin(
  state: PlatformState,
  tournamentId: string
): ActionResult<PlatformState> {
  const nextState: PlatformState = {
    ...state,
    tournaments: state.tournaments.filter((t) => t.id !== tournamentId),
  };
  savePlatformState(nextState);
  return { ok: true, message: 'Tournament removed.', data: nextState };
}

export function updateTournamentStatusCycle(current: TournamentStatus): TournamentStatus {
  if (current === 'upcoming') return 'live';
  if (current === 'live') return 'completed';
  return 'upcoming';
}

export function adminCreatePlayer(
  state: PlatformState,
  payload: {
    email: string;
    phone: string;
    password: string;
    ign: string;
    uid: string;
    favoriteGame: GameId;
  }
): ActionResult<PlatformState> {
  const emailClean = payload.email.trim().toLowerCase();
  if (!emailClean || !payload.password || !payload.ign.trim() || !payload.uid.trim()) {
    return { ok: false, message: 'Please fill in email, IGN, Game UID, and password.' };
  }
  if (state.users.some((u) => u.email.toLowerCase() === emailClean)) {
    return { ok: false, message: 'An account with this email already exists.' };
  }
  if (state.users.some((u) => u.ign.toLowerCase() === payload.ign.trim().toLowerCase())) {
    return { ok: false, message: 'This In-Game Name (IGN) is already registered.' };
  }

  const newPlayer: PlayerAccount = {
    id: `usr_${Date.now()}`,
    email: emailClean,
    phone: payload.phone.trim() || 'Not provided',
    password: payload.password,
    ign: payload.ign.trim(),
    uid: payload.uid.trim(),
    role: 'player',
    favoriteGame: payload.favoriteGame,
    animeCoins: 0,
    matchesPlayed: 0,
    wins: 0,
    createdAt: new Date().toISOString(),
  };

  const nextState: PlatformState = {
    ...state,
    users: [newPlayer, ...state.users],
  };
  savePlatformState(nextState);
  return {
    ok: true,
    message: `Player ${newPlayer.ign} added with 0 Anime Coins.`,
    data: nextState,
  };
}

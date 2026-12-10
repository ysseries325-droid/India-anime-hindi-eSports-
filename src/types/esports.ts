export type UserRole = 'player' | 'super_admin';

export type GameId =
  | 'free_fire'
  | 'bgmi'
  | 'minecraft'
  | 'scarfall_2'
  | 'cod_mobile'
  | 'multiplayer';

export type TournamentMode = 'Solo' | 'Duo' | 'Squad' | '4v4 Clash' | 'SMP PvP';

export type TournamentStatus = 'upcoming' | 'live' | 'completed';

export type WalletTransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'tournament_entry'
  | 'prize_payout'
  | 'admin_credit'
  | 'admin_debit';

export type WalletTransactionStatus =
  | 'pending_verification'
  | 'approved'
  | 'rejected'
  | 'completed';

export interface GameInfo {
  id: GameId;
  name: string;
  shortName: string;
  genre: string;
  platform: string;
  imageUrl?: string;
  accentHex: string;
  activeFormats: string[];
  description: string;
}

export interface PlayerAccount {
  id: string;
  email: string;
  phone: string;
  password: string;
  ign: string;
  uid: string;
  role: UserRole;
  favoriteGame: GameId;
  animeCoins: number;
  matchesPlayed: number;
  wins: number;
  createdAt: string;
}

export interface Tournament {
  id: string;
  title: string;
  gameId: GameId;
  gameName: string;
  mode: TournamentMode;
  map: string;
  entryFee: number;
  prizePool: number;
  perKillReward: number;
  maxSlots: number;
  filledSlots: number;
  startTime: string;
  status: TournamentStatus;
  roomId?: string;
  roomPassword?: string;
  rules: string[];
  bannerUrl?: string;
  winnerIgn?: string;
  createdAt: string;
}

export interface TournamentRegistration {
  id: string;
  tournamentId: string;
  tournamentTitle: string;
  gameName: string;
  mode: TournamentMode;
  userId: string;
  ign: string;
  gameUid: string;
  teamName?: string;
  entryFeePaid: number;
  registeredAt: string;
  placement?: string;
  kills?: number;
  coinsWon?: number;
  status: 'registered' | 'completed';
}

export interface WalletTransaction {
  id: string;
  userId: string;
  userIgn: string;
  userEmail: string;
  type: WalletTransactionType;
  amount: number;
  status: WalletTransactionStatus;
  method?: string;
  referenceCode?: string;
  note?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface PlatformState {
  users: PlayerAccount[];
  tournaments: Tournament[];
  registrations: TournamentRegistration[];
  transactions: WalletTransaction[];
  currentUserId: string | null;
}

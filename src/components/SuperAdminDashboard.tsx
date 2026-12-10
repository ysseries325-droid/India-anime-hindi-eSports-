import React, { useMemo, useState } from 'react';
import {
  Check,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { SUPPORTED_GAMES } from '../data/seedData';
import {
  GameId,
  PlatformState,
  TournamentMode,
  TournamentStatus,
} from '../types/esports';
import { updateTournamentStatusCycle } from '../services/esportsRepository';

interface SuperAdminDashboardProps {
  state: PlatformState;
  onReviewWallet: (
    transactionId: string,
    decision: 'approved' | 'rejected'
  ) => { ok: boolean; message: string };
  onAdjustCoins: (payload: {
    targetUserId: string;
    operation: 'credit' | 'debit';
    amount: number;
    reason: string;
  }) => { ok: boolean; message: string };
  onCreateTournament: (payload: {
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
  }) => { ok: boolean; message: string };
  onUpdateTournament: (
    tournamentId: string,
    updates: {
      status?: TournamentStatus;
      roomId?: string;
      roomPassword?: string;
      winnerIgn?: string;
    }
  ) => { ok: boolean; message: string };
  onDeleteTournament: (tournamentId: string) => { ok: boolean; message: string };
  onCreatePlayer: (payload: {
    email: string;
    phone: string;
    password: string;
    ign: string;
    uid: string;
    favoriteGame: GameId;
  }) => { ok: boolean; message: string };
  onOpenProfile: () => void;
  onResetDemoData: () => void;
  initialTab?: 'requests' | 'tournaments' | 'coins' | 'players';
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  state,
  onReviewWallet,
  onAdjustCoins,
  onCreateTournament,
  onUpdateTournament,
  onDeleteTournament,
  onCreatePlayer,
  onOpenProfile,
  onResetDemoData,
  initialTab = 'requests',
}) => {
  const [adminTab, setAdminTab] = useState<'requests' | 'tournaments' | 'coins' | 'players'>(
    initialTab
  );
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // New tournament form
  const [title, setTitle] = useState('');
  const [gameId, setGameId] = useState<GameId>('free_fire');
  const [mode, setMode] = useState<TournamentMode>('Squad');
  const [map, setMap] = useState('Bermuda Remastered');
  const [entryFee, setEntryFee] = useState('50');
  const [prizePool, setPrizePool] = useState('2500');
  const [perKillReward, setPerKillReward] = useState('15');
  const [maxSlots, setMaxSlots] = useState('48');
  const [startTime, setStartTime] = useState('2026-12-14T20:00');
  const [roomId, setRoomId] = useState('');
  const [roomPassword, setRoomPassword] = useState('');
  const [rulesText, setRulesText] = useState(
    'Mobile devices only; no emulators.\nKeep final scoreboard screenshot for tie-breaker verification.'
  );

  // Coin adjustment form
  const [targetUserId, setTargetUserId] = useState(
    state.users.find((u) => u.role === 'player')?.id || state.users[0]?.id || ''
  );
  const [operation, setOperation] = useState<'credit' | 'debit'>('credit');
  const [coinAmount, setCoinAmount] = useState('100');
  const [coinReason, setCoinReason] = useState('Tournament kill bounty payout');

  // Inline room editing state
  const [editingRoomId, setEditingRoomId] = useState<Record<string, { id: string; pass: string; winner: string }>>({});

  // Admin Add Player (0 AC) form state
  const [playerIgn, setPlayerIgn] = useState('');
  const [playerUid, setPlayerUid] = useState('');
  const [playerEmail, setPlayerEmail] = useState('');
  const [playerPhone, setPlayerPhone] = useState('');
  const [playerGame, setPlayerGame] = useState<GameId>('free_fire');
  const [playerPassword, setPlayerPassword] = useState('player123');
  const [playerSearch, setPlayerSearch] = useState('');

  const currentUser = state.users.find((u) => u.id === state.currentUserId);
  const isSuperAdmin = currentUser?.role === 'super_admin';

  const pendingRequests = useMemo(
    () => state.transactions.filter((t) => t.status === 'pending_verification'),
    [state.transactions]
  );

  const totalCirculatingCoins = useMemo(
    () => state.users.reduce((sum, u) => sum + u.animeCoins, 0),
    [state.users]
  );

  if (!isSuperAdmin) {
    return (
      <div className="rounded-2xl bg-[#111119] border border-white/10 p-8 sm:p-12 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
        <h1 className="font-display text-3xl font-bold text-white">Super Admin Access Required</h1>
        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          This console is restricted to INDIA ANIME HINDI ESPORTS Super Admins. Sign in with an administrator account to create tournaments and approve Anime Coin requests.
        </p>
      </div>
    );
  }

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onCreateTournament({
      title,
      gameId,
      mode,
      map,
      entryFee: Number(entryFee),
      prizePool: Number(prizePool),
      perKillReward: Number(perKillReward),
      maxSlots: Number(maxSlots),
      startTime,
      roomId,
      roomPassword,
      rulesText,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setTitle('');
      setRoomId('');
      setRoomPassword('');
    }
  };

  const handleCoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAdjustCoins({
      targetUserId,
      operation,
      amount: Number(coinAmount),
      reason: coinReason,
    });
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-purple-300">
            <ShieldCheck className="w-4 h-4" />
            <span>Super Admin Operations Console · Signed in as {currentUser.ign}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white mt-1">
            Tournament &amp; Anime Coin Control
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onOpenProfile}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#111119] hover:bg-[#1B1B27] border border-white/10 text-xs font-medium text-zinc-200 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <User className="w-3.5 h-3.5 text-purple-400" />
            My Player View
          </button>
          <button
            type="button"
            onClick={onResetDemoData}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#111119] hover:bg-[#1B1B27] border border-white/10 text-xs font-medium text-zinc-300 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo State
          </button>
        </div>
      </div>

      {/* Admin KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block">Pending Wallet Queue</span>
          <span className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
            {pendingRequests.length}
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block">Total Tournaments</span>
          <span className="font-mono text-2xl font-bold text-white tabular-nums">
            {state.tournaments.length}
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block">Registered Players</span>
          <span className="font-mono text-2xl font-bold text-white tabular-nums">
            {state.users.length}
          </span>
        </div>
        <div className="p-4 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block">Circulating Anime Coins</span>
          <span className="font-mono text-2xl font-bold text-purple-300 tabular-nums">
            {totalCirculatingCoins.toLocaleString('en-IN')} AC
          </span>
        </div>
      </div>

      {/* Admin Section Switch */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAdminTab('requests');
            setFeedback(null);
          }}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
            adminTab === 'requests'
              ? 'bg-rose-600 text-white'
              : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
          }`}
        >
          Deposit &amp; Withdrawal Queue ({pendingRequests.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setAdminTab('tournaments');
            setFeedback(null);
          }}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
            adminTab === 'tournaments'
              ? 'bg-rose-600 text-white'
              : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
          }`}
        >
          Tournament Manager
        </button>
        <button
          type="button"
          onClick={() => {
            setAdminTab('coins');
            setFeedback(null);
          }}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
            adminTab === 'coins'
              ? 'bg-rose-600 text-white'
              : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
          }`}
        >
          Anime Coin Management
        </button>
        <button
          type="button"
          onClick={() => {
            setAdminTab('players');
            setFeedback(null);
          }}
          className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
            adminTab === 'players'
              ? 'bg-rose-600 text-white'
              : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
          }`}
        >
          All Players ({state.users.length})
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-sm ${
            feedback.ok
              ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border border-rose-500/40 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: Deposit & Withdrawal Verification Queue */}
      {adminTab === 'requests' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#111119] border border-white/10 overflow-hidden">
            <div className="p-4 sm:px-6 border-b border-white/10">
              <h2 className="font-display text-xl font-bold text-white">
                Pending Manual Verification Requests
              </h2>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-400">
                All deposit UTRs and withdrawal requests have been reviewed.
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`font-semibold uppercase tracking-wide ${
                            req.type === 'deposit' ? 'text-emerald-400' : 'text-purple-400'
                          }`}
                        >
                          {req.type}
                        </span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-200 font-medium">{req.userIgn}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-400">{req.userEmail}</span>
                      </div>
                      <p className="font-mono text-lg font-bold text-white tabular-nums">
                        {req.amount.toLocaleString('en-IN')} AC{' '}
                        <span className="text-xs font-sans font-normal text-zinc-400">
                          via {req.method} · Ref: {req.referenceCode}
                        </span>
                      </p>
                      <p className="text-xs text-zinc-400">
                        {req.note} · Submitted{' '}
                        {new Date(req.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const res = onReviewWallet(req.id, 'approved');
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = onReviewWallet(req.id, 'rejected');
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1B1B27] hover:bg-rose-600 border border-white/10 text-xs font-semibold text-zinc-200 hover:text-white inline-flex items-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Tournament Manager */}
      {adminTab === 'tournaments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Create Form */}
          <form
            onSubmit={handleCreateSubmit}
            className="lg:col-span-5 rounded-2xl bg-[#111119] border border-white/10 p-5 sm:p-6 space-y-4 self-start"
          >
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-rose-400" />
              Create Tournament
            </h2>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-300">Tournament Title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Demon Slayer Bermuda Cup"
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:border-rose-500 focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Game</span>
                <select
                  value={gameId}
                  onChange={(e) => setGameId(e.target.value as GameId)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:outline-none"
                >
                  {SUPPORTED_GAMES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.shortName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Mode</span>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as TournamentMode)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:outline-none"
                >
                  <option value="Solo">Solo</option>
                  <option value="Duo">Duo</option>
                  <option value="Squad">Squad</option>
                  <option value="4v4 Clash">4v4 Clash</option>
                  <option value="SMP PvP">SMP PvP</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Map / Server</span>
                <input
                  type="text"
                  value={map}
                  onChange={(e) => setMap(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Start Time</span>
                <input
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-xs text-white focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-zinc-300">Entry (AC)</span>
                <input
                  type="number"
                  min={0}
                  value={entryFee}
                  onChange={(e) => setEntryFee(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-zinc-300">Prize (AC)</span>
                <input
                  type="number"
                  min={0}
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-zinc-300">Per Kill</span>
                <input
                  type="number"
                  min={0}
                  value={perKillReward}
                  onChange={(e) => setPerKillReward(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-zinc-300">Max Slots</span>
                <input
                  type="number"
                  min={2}
                  value={maxSlots}
                  onChange={(e) => setMaxSlots(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Room ID (Optional)</span>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="e.g. 5510293"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Password (Optional)</span>
                <input
                  type="text"
                  value={roomPassword}
                  onChange={(e) => setRoomPassword(e.target.value)}
                  placeholder="e.g. ANIME99"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-300">Rules (one per line)</span>
              <textarea
                rows={3}
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white"
            >
              Publish Tournament
            </button>
          </form>

          {/* Existing Tournaments List */}
          <div className="lg:col-span-7 space-y-3">
            {state.tournaments.map((trn) => {
              const draft = editingRoomId[trn.id] || {
                id: trn.roomId || '',
                pass: trn.roomPassword || '',
                winner: trn.winnerIgn || '',
              };
              return (
                <div
                  key={trn.id}
                  className="rounded-2xl bg-[#111119] border border-white/10 p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-zinc-400">
                        {trn.gameName} · {trn.mode} · {trn.filledSlots}/{trn.maxSlots} Slots ·{' '}
                        {trn.entryFee} AC Entry
                      </p>
                      <h3 className="font-display text-xl font-bold text-white">{trn.title}</h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const nextStatus = updateTournamentStatusCycle(trn.status);
                          const res = onUpdateTournament(trn.id, { status: nextStatus });
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        className="min-h-[36px] px-3 py-1 rounded-lg bg-[#1A1A26] border border-white/10 text-xs font-semibold capitalize text-purple-300 hover:text-white"
                      >
                        Status: {trn.status}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = onDeleteTournament(trn.id);
                          setFeedback({ ok: res.ok, text: res.message });
                        }}
                        aria-label={`Delete ${trn.title}`}
                        className="min-w-[36px] min-h-[36px] rounded-lg bg-[#1A1A26] hover:bg-rose-600 border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10">
                    <input
                      type="text"
                      placeholder="Room ID"
                      value={draft.id}
                      onChange={(e) =>
                        setEditingRoomId((prev) => ({
                          ...prev,
                          [trn.id]: { ...draft, id: e.target.value },
                        }))
                      }
                      className="min-h-[38px] px-2.5 rounded-lg bg-[#09090D] border border-white/15 font-mono text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Room Password"
                      value={draft.pass}
                      onChange={(e) =>
                        setEditingRoomId((prev) => ({
                          ...prev,
                          [trn.id]: { ...draft, pass: e.target.value },
                        }))
                      }
                      className="min-h-[38px] px-2.5 rounded-lg bg-[#09090D] border border-white/15 font-mono text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Winner IGN"
                      value={draft.winner}
                      onChange={(e) =>
                        setEditingRoomId((prev) => ({
                          ...prev,
                          [trn.id]: { ...draft, winner: e.target.value },
                        }))
                      }
                      className="min-h-[38px] px-2.5 rounded-lg bg-[#09090D] border border-white/15 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = onUpdateTournament(trn.id, {
                          roomId: draft.id,
                          roomPassword: draft.pass,
                          winnerIgn: draft.winner,
                        });
                        setFeedback({ ok: res.ok, text: res.message });
                      }}
                      className="min-h-[38px] px-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white"
                    >
                      Save Lobby
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Anime Coin Management */}
      {adminTab === 'coins' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCoinSubmit}
            className="lg:col-span-5 rounded-2xl bg-[#111119] border border-white/10 p-5 sm:p-6 space-y-4 self-start"
          >
            <h2 className="font-display text-2xl font-bold text-white">
              Direct Anime Coin Adjustment
            </h2>
            <p className="text-xs text-zinc-400">
              Credit prize payouts or debit penalties with an automatic ledger audit entry.
            </p>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-300">Select Player</span>
              <select
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white"
              >
                {state.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.ign} ({u.animeCoins} AC · {u.email})
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Action</span>
                <select
                  value={operation}
                  onChange={(e) => setOperation(e.target.value as 'credit' | 'debit')}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white"
                >
                  <option value="credit">Credit (+ AC)</option>
                  <option value="debit">Debit (- AC)</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Amount (AC)</span>
                <input
                  type="number"
                  min={1}
                  required
                  value={coinAmount}
                  onChange={(e) => setCoinAmount(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-zinc-300">Audit Reason</span>
              <input
                type="text"
                required
                value={coinReason}
                onChange={(e) => setCoinReason(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white"
              />
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold text-white"
            >
              Apply Coin Adjustment
            </button>
          </form>

          {/* Player Balances & Audit Log */}
          <div className="lg:col-span-7 rounded-2xl bg-[#111119] border border-white/10 overflow-hidden">
            <div className="p-4 sm:px-6 border-b border-white/10">
              <h2 className="font-display text-xl font-bold text-white">Player Wallets</h2>
            </div>
            <div className="divide-y divide-white/10">
              {state.users.map((u) => (
                <div
                  key={u.id}
                  className="p-4 sm:px-6 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {u.ign}{' '}
                      <span className="text-xs font-normal text-zinc-400">
                        · {u.role === 'super_admin' ? 'Super Admin' : 'Player'}
                      </span>
                    </p>
                    <p className="text-xs text-zinc-400">
                      {u.email} · UID {u.uid}
                    </p>
                  </div>
                  <span className="font-mono text-base font-bold text-purple-300 tabular-nums">
                    {u.animeCoins.toLocaleString('en-IN')} AC
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: All Players Directory & Add Player (0 AC) */}
      {adminTab === 'players' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = onCreatePlayer({
                email: playerEmail,
                phone: playerPhone,
                password: playerPassword,
                ign: playerIgn,
                uid: playerUid,
                favoriteGame: playerGame,
              });
              setFeedback({ ok: res.ok, text: res.message });
              if (res.ok) {
                setPlayerIgn('');
                setPlayerUid('');
                setPlayerEmail('');
                setPlayerPhone('');
              }
            }}
            className="lg:col-span-5 rounded-2xl bg-[#111119] border border-white/10 p-5 sm:p-6 space-y-4 self-start"
          >
            <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-rose-400" />
              Add New Player (0 Coins)
            </h2>
            <p className="text-xs text-zinc-400">
              Register a player directly into the roster. All newly added accounts begin with 0 Anime Coins.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">In-Game Name (IGN)</span>
                <input
                  type="text"
                  required
                  value={playerIgn}
                  onChange={(e) => setPlayerIgn(e.target.value)}
                  placeholder="e.g. SasukeFF_IN"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Game UID</span>
                <input
                  type="text"
                  required
                  value={playerUid}
                  onChange={(e) => setPlayerUid(e.target.value)}
                  placeholder="e.g. 3190441289"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Email</span>
                <input
                  type="email"
                  required
                  value={playerEmail}
                  onChange={(e) => setPlayerEmail(e.target.value)}
                  placeholder="player@domain.in"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Phone</span>
                <input
                  type="tel"
                  value={playerPhone}
                  onChange={(e) => setPlayerPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Favorite Game</span>
                <select
                  value={playerGame}
                  onChange={(e) => setPlayerGame(e.target.value as GameId)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 text-sm text-white focus:outline-none"
                >
                  {SUPPORTED_GAMES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.shortName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Initial Password</span>
                <input
                  type="text"
                  required
                  minLength={6}
                  value={playerPassword}
                  onChange={(e) => setPlayerPassword(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/15 font-mono text-sm text-white focus:outline-none"
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white"
            >
              Add Player (0 AC)
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-[#111119] border border-white/10 overflow-hidden">
            <div className="p-4 sm:px-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-white">
                All Registered Players ({state.users.length})
              </h2>
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={playerSearch}
                  onChange={(e) => setPlayerSearch(e.target.value)}
                  placeholder="Search IGN, UID, email..."
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 rounded-lg bg-[#09090D] border border-white/15 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-white/10">
              {state.users
                .filter((u) => {
                  if (!playerSearch.trim()) return true;
                  const q = playerSearch.trim().toLowerCase();
                  return (
                    u.ign.toLowerCase().includes(q) ||
                    u.uid.toLowerCase().includes(q) ||
                    u.email.toLowerCase().includes(q)
                  );
                })
                .map((u) => (
                  <div
                    key={u.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-white">
                        {u.ign}{' '}
                        <span className="text-xs font-normal text-zinc-400">
                          · {u.role === 'super_admin' ? 'Super Admin' : 'Player'} ·{' '}
                          {SUPPORTED_GAMES.find((g) => g.id === u.favoriteGame)?.shortName ||
                            u.favoriteGame}
                        </span>
                      </p>
                      <p className="text-xs text-zinc-400 font-mono">
                        UID {u.uid} · {u.email} · {u.phone}
                      </p>
                      <p className="text-[11px] text-zinc-500 tabular-nums">
                        {u.matchesPlayed} Matches · {u.wins} Wins
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-bold text-purple-300 tabular-nums">
                        {u.animeCoins.toLocaleString('en-IN')} AC
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetUserId(u.id);
                          setAdminTab('coins');
                        }}
                        className="min-h-[34px] px-3 py-1 rounded-lg bg-[#1A1A26] hover:bg-purple-600 border border-white/10 text-xs font-medium text-zinc-200 hover:text-white transition-colors"
                      >
                        Manage Coins
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Lock, MapPin, Search, ShieldAlert, Trophy, Users, X } from 'lucide-react';
import { SUPPORTED_GAMES } from '../data/seedData';
import {
  GameId,
  PlayerAccount,
  Tournament,
  TournamentRegistration,
  TournamentStatus,
} from '../types/esports';
import { AnimeCoinIcon, GameArtwork } from './GameArtwork';

interface TournamentsViewProps {
  tournaments: Tournament[];
  registrations: TournamentRegistration[];
  currentUser: PlayerAccount | null;
  selectedGameFilter: GameId | 'all';
  onChangeGameFilter: (gameId: GameId | 'all') => void;
  selectedTournament: Tournament | null;
  onSelectTournament: (t: Tournament | null) => void;
  onRegister: (payload: {
    tournamentId: string;
    ign: string;
    gameUid: string;
    teamName?: string;
  }) => { ok: boolean; message: string };
  onOpenAuth: () => void;
  onGoToWallet: () => void;
}

export const TournamentsView: React.FC<TournamentsViewProps> = ({
  tournaments,
  registrations,
  currentUser,
  selectedGameFilter,
  onChangeGameFilter,
  selectedTournament,
  onSelectTournament,
  onRegister,
  onOpenAuth,
  onGoToWallet,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | TournamentStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal registration form state
  const [ignInput, setIgnInput] = useState(currentUser?.ign || '');
  const [uidInput, setUidInput] = useState(currentUser?.uid || '');
  const [teamNameInput, setTeamNameInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const openDetail = (trn: Tournament) => {
    setIgnInput(currentUser?.ign || '');
    setUidInput(currentUser?.uid || '');
    setTeamNameInput('');
    setFeedback(null);
    onSelectTournament(trn);
  };

  const filteredTournaments = useMemo(() => {
    return tournaments.filter((t) => {
      if (selectedGameFilter !== 'all' && t.gameId !== selectedGameFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.gameName.toLowerCase().includes(q) ||
          t.map.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tournaments, selectedGameFilter, statusFilter, searchQuery]);

  const userRegisteredIds = useMemo(() => {
    if (!currentUser) return new Set<string>();
    return new Set(
      registrations.filter((r) => r.userId === currentUser.id).map((r) => r.tournamentId)
    );
  }, [registrations, currentUser]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTournament) return;
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    const res = onRegister({
      tournamentId: selectedTournament.id,
      ign: ignInput,
      gameUid: uidInput,
      teamName: teamNameInput,
    });
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Tournament Brackets &amp; Scrims
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Filter by game title, lobby status, or map. Room IDs unlock for registered players.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tournaments or maps..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#111119] border border-white/10 focus:border-purple-500 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Controls */}
      <div className="space-y-3">
        {/* Game Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onChangeGameFilter('all')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedGameFilter === 'all'
                ? 'bg-rose-600 text-white'
                : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
            }`}
          >
            All Games
          </button>
          {SUPPORTED_GAMES.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => onChangeGameFilter(game.id)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedGameFilter === game.id
                  ? 'bg-rose-600 text-white'
                  : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
              }`}
            >
              {game.shortName}
            </button>
          ))}
        </div>

        {/* Status Segmented Tabs */}
        <div className="inline-flex items-center p-1 rounded-xl bg-[#111119] border border-white/10">
          {(['all', 'live', 'upcoming', 'completed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === status
                  ? 'bg-[#222233] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {status === 'all' ? 'All Statuses' : status}
            </button>
          ))}
        </div>
      </div>

      {/* Tournament Grid */}
      {filteredTournaments.length === 0 ? (
        <div className="rounded-2xl bg-[#111119] border border-white/10 p-10 text-center space-y-3">
          <p className="font-display text-2xl font-bold text-white">No Tournaments Match Filters</p>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Try clearing your search or switching back to All Games to inspect upcoming India Anime Hindi Esports brackets.
          </p>
          <button
            type="button"
            onClick={() => {
              onChangeGameFilter('all');
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTournaments.map((trn) => {
            const isRegistered = userRegisteredIds.has(trn.id);
            const slotsFull = trn.filledSlots >= trn.maxSlots;
            const fillPct = Math.min(100, Math.round((trn.filledSlots / trn.maxSlots) * 100));

            return (
              <article
                key={trn.id}
                className="group rounded-2xl overflow-hidden bg-[#111119] border border-white/10 hover:border-purple-500/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <GameArtwork
                    gameId={trn.gameId}
                    title={trn.gameName}
                    imageUrl={trn.bannerUrl}
                    className="w-full h-40"
                  />

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-zinc-400 truncate">
                        {trn.gameName} · {trn.mode}
                      </span>
                      <span
                        className={`font-semibold whitespace-nowrap shrink-0 ${
                          trn.status === 'live'
                            ? 'text-rose-400'
                            : trn.status === 'upcoming'
                            ? 'text-purple-400'
                            : 'text-zinc-400'
                        }`}
                      >
                        {trn.status === 'live'
                          ? 'Live'
                          : trn.status === 'upcoming'
                          ? 'Upcoming'
                          : 'Completed'}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-white leading-snug">
                      {trn.title}
                    </h2>

                    <div className="space-y-1 text-xs text-zinc-400">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span>{trn.map}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span className="tabular-nums">
                          {new Date(trn.startTime).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-4">
                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/10 text-left">
                    <div>
                      <span className="text-[11px] text-zinc-400 block">Prize Pool</span>
                      <span className="font-mono text-sm font-bold text-white tabular-nums">
                        {trn.prizePool} AC
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-400 block">Per Kill</span>
                      <span className="font-mono text-sm font-bold text-zinc-200 tabular-nums">
                        {trn.perKillReward} AC
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-zinc-400 block">Entry</span>
                      <span className="font-mono text-sm font-bold text-purple-300 tabular-nums">
                        {trn.entryFee} AC
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-zinc-400 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        {trn.filledSlots}/{trn.maxSlots} Joined
                      </span>
                      {trn.winnerIgn && (
                        <span className="text-amber-300 inline-flex items-center gap-1">
                          <Trophy className="w-3.5 h-3.5" /> {trn.winnerIgn}
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-500 to-purple-500"
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDetail(trn)}
                    className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors ${
                      isRegistered
                        ? 'bg-purple-600/20 border border-purple-500/50 text-purple-200 hover:bg-purple-600/30'
                        : trn.status === 'completed' || slotsFull
                        ? 'bg-[#1A1A26] border border-white/10 text-zinc-300 hover:text-white'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                    }`}
                  >
                    {isRegistered
                      ? 'Registered · View Room Info'
                      : trn.status === 'completed'
                      ? 'View Match Summary'
                      : slotsFull
                      ? 'Lobby Full · View Details'
                      : `Register (${trn.entryFee} AC)`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tournament Detail & Registration Drawer / Modal */}
      {selectedTournament && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tournament-modal-title"
        >
          <div className="w-full md:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-[#111119] border border-white/15">
            {/* Mobile Sheet Grabber */}
            <div className="md:hidden pt-3 pb-1">
              <div className="w-10 h-1.5 rounded-full bg-white/20 mx-auto" />
            </div>

            <div className="p-5 sm:p-6 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-purple-300">
                  {selectedTournament.gameName} · {selectedTournament.mode} · {selectedTournament.map}
                </p>
                <h2
                  id="tournament-modal-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-white mt-1"
                >
                  {selectedTournament.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectTournament(null)}
                aria-label="Close tournament details"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Economics Row */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-[#09090D] border border-white/10">
                <div>
                  <span className="text-xs text-zinc-400 block">Entry Fee</span>
                  <span className="font-mono text-lg font-bold text-purple-300 tabular-nums">
                    {selectedTournament.entryFee} AC
                  </span>
                </div>
                <div>
                  <span className="text-xs text-zinc-400 block">Prize Pool</span>
                  <span className="font-mono text-lg font-bold text-white tabular-nums">
                    {selectedTournament.prizePool} AC
                  </span>
                </div>
                <div>
                  <span className="text-xs text-zinc-400 block">Slots</span>
                  <span className="font-mono text-lg font-bold text-white tabular-nums">
                    {selectedTournament.filledSlots}/{selectedTournament.maxSlots}
                  </span>
                </div>
              </div>

              {/* Room Credentials Box */}
              <div className="p-4 rounded-xl bg-[#161623] border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Custom Room Access</span>
                  {userRegisteredIds.has(selectedTournament.id) ? (
                    <span className="text-xs font-medium text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-400 inline-flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> Registered Players Only
                    </span>
                  )}
                </div>
                {userRegisteredIds.has(selectedTournament.id) ? (
                  <div className="grid grid-cols-2 gap-3 pt-1 font-mono text-sm">
                    <div className="p-2.5 rounded-lg bg-[#09090D] border border-white/10">
                      <span className="text-[11px] text-zinc-400 block">Room ID</span>
                      <span className="text-white font-semibold">
                        {selectedTournament.roomId || 'Pending Admin Drop'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#09090D] border border-white/10">
                      <span className="text-[11px] text-zinc-400 block">Password</span>
                      <span className="text-white font-semibold">
                        {selectedTournament.roomPassword || 'TBA before match'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400">
                    Complete registration below to unlock room credentials and join instructions.
                  </p>
                )}
              </div>

              {/* Rules List */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-white">Tournament Rules</h3>
                <ul className="space-y-1.5 text-sm text-zinc-300 list-disc pl-5">
                  {selectedTournament.rules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>

              {/* Registration Section */}
              {userRegisteredIds.has(selectedTournament.id) ? (
                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-sm text-emerald-200 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Your slot is confirmed in this lobby. Good luck in the arena!</span>
                </div>
              ) : selectedTournament.status === 'completed' ? (
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-sm text-zinc-300">
                  Tournament completed. Winner: {selectedTournament.winnerIgn || 'Verified Squad'}.
                </div>
              ) : !currentUser ? (
                <div className="p-4 rounded-xl bg-[#09090D] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="text-sm text-zinc-300">
                    Sign in to your player account to register with Anime Coins.
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white whitespace-nowrap shrink-0"
                  >
                    Sign In / Sign Up
                  </button>
                </div>
              ) : (
                <form onSubmit={handleJoinSubmit} className="space-y-4 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Confirm In-Game Identity</span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-purple-300">
                      <AnimeCoinIcon className="w-3.5 h-3.5" />
                      Wallet: {currentUser.animeCoins} AC
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-zinc-300">In-Game Name (IGN)</span>
                      <input
                        type="text"
                        required
                        value={ignInput}
                        onChange={(e) => setIgnInput(e.target.value)}
                        placeholder="e.g. AaravSenpai"
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-rose-500 text-sm text-white focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-zinc-300">Game Character UID</span>
                      <input
                        type="text"
                        required
                        value={uidInput}
                        onChange={(e) => setUidInput(e.target.value)}
                        placeholder="e.g. 2148905412"
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-rose-500 text-sm font-mono text-white focus:outline-none"
                      />
                    </label>
                  </div>

                  {selectedTournament.mode !== 'Solo' && (
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-zinc-300">
                        Squad / Clan Name (Optional)
                      </span>
                      <input
                        type="text"
                        value={teamNameInput}
                        onChange={(e) => setTeamNameInput(e.target.value)}
                        placeholder="e.g. Team Akatsuki IN"
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-rose-500 text-sm text-white focus:outline-none"
                      />
                    </label>
                  )}

                  {feedback && (
                    <div
                      className={`p-3.5 rounded-xl text-sm flex items-start gap-2.5 ${
                        feedback.ok
                          ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-200'
                          : 'bg-rose-950/40 border border-rose-500/40 text-rose-200'
                      }`}
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p>{feedback.text}</p>
                        {!feedback.ok && feedback.text.includes('Insufficient') && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectTournament(null);
                              onGoToWallet();
                            }}
                            className="text-xs font-semibold text-purple-300 underline"
                          >
                            Open Anime Coin Wallet to Request Deposit
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={selectedTournament.filledSlots >= selectedTournament.maxSlots}
                    className="w-full min-h-[48px] py-3 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-sm font-semibold text-white transition-colors"
                  >
                    Confirm Registration ({selectedTournament.entryFee} AC)
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

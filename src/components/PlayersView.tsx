import React, { useMemo, useState } from 'react';
import { Search, Trophy, UserPlus, Users } from 'lucide-react';
import { SUPPORTED_GAMES } from '../data/seedData';
import { GameId, PlayerAccount } from '../types/esports';
import { AnimeCoinIcon } from './GameArtwork';

interface PlayersViewProps {
  users: PlayerAccount[];
  currentUser: PlayerAccount | null;
  onOpenAuth: () => void;
  onAdminAddPlayer?: () => void;
}

export const PlayersView: React.FC<PlayersViewProps> = ({
  users,
  currentUser,
  onOpenAuth,
  onAdminAddPlayer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [gameFilter, setGameFilter] = useState<GameId | 'all'>('all');

  const sortedPlayers = useMemo(() => {
    return [...users]
      .filter((u) => {
        if (gameFilter !== 'all' && u.favoriteGame !== gameFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          return (
            u.ign.toLowerCase().includes(q) ||
            u.uid.toLowerCase().includes(q) ||
            u.favoriteGame.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.wins - a.wins || b.matchesPlayed - a.matchesPlayed);
  }, [users, gameFilter, searchQuery]);

  const getGameShortName = (gameId: GameId) =>
    SUPPORTED_GAMES.find((g) => g.id === gameId)?.shortName || gameId;

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            All Registered Players
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Official INDIA ANIME HINDI ESPORTS player roster. New accounts start at 0 Anime Coins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search IGN or Game UID..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#111119] border border-white/10 focus:border-purple-500 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>

          {currentUser?.role === 'super_admin' && onAdminAddPlayer ? (
            <button
              type="button"
              onClick={onAdminAddPlayer}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              Add Player (0 AC)
            </button>
          ) : !currentUser ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              Join Roster (0 AC)
            </button>
          ) : null}
        </div>
      </div>

      {/* Game Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setGameFilter('all')}
          className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
            gameFilter === 'all'
              ? 'bg-rose-600 text-white'
              : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
          }`}
        >
          All Players ({users.length})
        </button>
        {SUPPORTED_GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setGameFilter(g.id)}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              gameFilter === g.id
                ? 'bg-rose-600 text-white'
                : 'bg-[#111119] border border-white/10 text-zinc-300 hover:text-white'
            }`}
          >
            {g.shortName}
          </button>
        ))}
      </div>

      {/* Player Cards / Table */}
      {sortedPlayers.length === 0 ? (
        <div className="rounded-2xl bg-[#111119] border border-white/10 p-8 text-center space-y-2">
          <Users className="w-7 h-7 text-zinc-500 mx-auto" />
          <p className="text-sm text-zinc-400">No players match your search or game filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedPlayers.map((player, index) => {
            const isSelf = currentUser?.id === player.id;
            return (
              <div
                key={player.id}
                className={`rounded-2xl bg-[#111119] border p-5 space-y-4 ${
                  isSelf ? 'border-purple-500/60' : 'border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-zinc-400">
                      #{index + 1} · {getGameShortName(player.favoriteGame)} ·{' '}
                      {player.role === 'super_admin' ? 'Super Admin' : 'Player'}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-white mt-0.5">
                      {player.ign}
                    </h2>
                    <p className="font-mono text-xs text-zinc-400">UID: {player.uid}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[11px] text-zinc-400 block">Balance</span>
                    <span className="font-mono text-sm font-bold text-purple-300 inline-flex items-center gap-1 tabular-nums">
                      <AnimeCoinIcon className="w-3.5 h-3.5" />
                      {player.animeCoins.toLocaleString('en-IN')} AC
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-zinc-400 block">Matches</span>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {player.matchesPlayed}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Wins</span>
                    <span className="font-mono font-semibold text-rose-400 inline-flex items-center gap-1 tabular-nums">
                      <Trophy className="w-3 h-3" />
                      {player.wins}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block">Joined</span>
                    <span className="font-mono text-zinc-300 tabular-nums">
                      {new Date(player.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

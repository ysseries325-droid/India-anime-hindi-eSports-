import React, { useState } from 'react';
import { ArrowRight, ChevronRight, ShieldCheck, Trophy, Users, Wallet } from 'lucide-react';
import { HERO_BANNER_IMAGE, SUPPORTED_GAMES } from '../data/seedData';
import { GameId, PlayerAccount, Tournament } from '../types/esports';
import { AnimeCoinIcon, GameArtwork } from './GameArtwork';
import { AppView } from './Navbar';

interface HomeViewProps {
  tournaments: Tournament[];
  currentUser: PlayerAccount | null;
  onSelectGame: (gameId: GameId) => void;
  onSelectTournament: (tournament: Tournament) => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  tournaments,
  currentUser,
  onSelectGame,
  onSelectTournament,
  onNavigate,
  onOpenAuth,
}) => {
  const [heroError, setHeroError] = useState(false);

  const liveAndUpcoming = tournaments
    .filter((t) => t.status === 'live' || t.status === 'upcoming')
    .slice(0, 3);

  const totalPrizePool = tournaments
    .filter((t) => t.status !== 'completed')
    .reduce((acc, t) => acc + t.prizePool, 0);

  const totalActiveSlots = tournaments
    .filter((t) => t.status !== 'completed')
    .reduce((acc, t) => acc + t.filledSlots, 0);

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111119]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Editorial Content */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 relative z-10">
            <div className="space-y-4">
              <p className="text-xs sm:text-sm font-medium text-rose-400 tracking-wide">
                Indian Anime Gaming Community · Daily Competitive Scrims
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.03] [text-wrap:balance]">
                Compete Across India&apos;s Premier Anime Esports Arenas
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-xl">
                Join verified Hindi-community lobbies for Free Fire MAX, BGMI, Minecraft, ScarFall 2.0, and Call of Duty Mobile. Manage entry fees and winnings cleanly with Anime Coins.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('tournaments')}
                className="min-h-[46px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                Browse Tournaments
                <ArrowRight className="w-4 h-4" />
              </button>

              {currentUser ? (
                <button
                  type="button"
                  onClick={() => onNavigate('wallet')}
                  className="min-h-[46px] px-5 py-3 rounded-xl bg-[#1A1A26] hover:bg-[#232334] border border-white/10 text-sm font-semibold text-zinc-100 inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <Wallet className="w-4 h-4 text-purple-400" />
                  Anime Coin Wallet
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="min-h-[46px] px-5 py-3 rounded-xl bg-[#1A1A26] hover:bg-[#232334] border border-white/10 text-sm font-semibold text-zinc-100 inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  Create Player Account
                </button>
              )}
            </div>
          </div>

          {/* Right Hero Visual */}
          <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[320px] lg:min-h-[420px] bg-[#140F1C]">
            {!heroError ? (
              <img
                src={HERO_BANNER_IMAGE}
                alt="INDIA ANIME HINDI ESPORTS Championship Stage"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="w-full h-full lg:absolute lg:inset-0 object-cover object-center"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-rose-950/60 via-[#12121C] to-purple-950/60 p-8">
                <span className="font-display text-3xl font-bold text-white/80">
                  INDIA ANIME HINDI ESPORTS
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111119] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#111119] lg:via-[#111119]/25 lg:to-transparent" />
          </div>
        </div>
      </section>

      {/* 4-Column Arena Metrics Strip */}
      <section aria-label="Platform Overview" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Active Prize Pool</span>
            <Trophy className="w-4 h-4 text-rose-400 shrink-0" />
          </div>
          <p className="font-mono text-2xl font-bold text-white tabular-nums">
            {totalPrizePool.toLocaleString('en-IN')} AC
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Players Registered</span>
            <Users className="w-4 h-4 text-purple-400 shrink-0" />
          </div>
          <p className="font-mono text-2xl font-bold text-white tabular-nums">
            {totalActiveSlots} Slots
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Supported Titles</span>
            <AnimeCoinIcon className="w-4 h-4 shrink-0" />
          </div>
          <p className="font-mono text-2xl font-bold text-white tabular-nums">
            {SUPPORTED_GAMES.length} Games
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <div className="flex items-center justify-between text-zinc-400 text-xs sm:text-sm mb-2">
            <span>Payout Audit</span>
            <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
          </div>
          <p className="font-display text-2xl font-bold text-white tracking-wide">
            Admin Verified
          </p>
        </div>
      </section>

      {/* Supported Games Grid */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Esports Game Arenas
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Select a title to view open Solo, Duo, Squad, and SMP lobbies.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tournaments')}
            className="text-sm font-medium text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[44px]"
          >
            All Lobbies
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {SUPPORTED_GAMES.map((game) => {
            const gameCount = tournaments.filter(
              (t) => t.gameId === game.id && t.status !== 'completed'
            ).length;
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame(game.id)}
                className="group text-left rounded-2xl overflow-hidden bg-[#111119] border border-white/10 hover:border-rose-500/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 flex flex-col"
              >
                <GameArtwork
                  gameId={game.id}
                  title={game.name}
                  imageUrl={game.imageUrl}
                  className="w-full h-44"
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-white group-hover:text-rose-400 transition-colors">
                        {game.name}
                      </h3>
                      <span className="text-xs font-mono text-purple-300 tabular-nums shrink-0">
                        {gameCount} Active
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      {game.genre} · {game.platform}
                    </p>
                    <p className="text-sm text-zinc-300 leading-relaxed pt-1">
                      {game.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                    <span>{game.activeFormats.join(' / ')}</span>
                    <span className="text-rose-400 font-medium inline-flex items-center gap-1">
                      View Matches <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Tournaments */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Featured Tournaments
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Register directly with your In-Game Name and UID using Anime Coins.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tournaments')}
            className="text-sm font-medium text-purple-400 hover:text-purple-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[44px]"
          >
            Full Schedule
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {liveAndUpcoming.map((trn) => {
            const pct = Math.min(100, Math.round((trn.filledSlots / trn.maxSlots) * 100));
            return (
              <div
                key={trn.id}
                className="rounded-2xl bg-[#111119] border border-white/10 p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-zinc-400 truncate">
                      {trn.gameName} · {trn.mode}
                    </span>
                    <span
                      className={`font-semibold whitespace-nowrap shrink-0 ${
                        trn.status === 'live' ? 'text-rose-400' : 'text-purple-400'
                      }`}
                    >
                      {trn.status === 'live' ? 'Live Now' : 'Upcoming'}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white leading-snug">
                    {trn.title}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Map: {trn.map} · {new Date(trn.startTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-white/10">
                    <div>
                      <span className="text-xs text-zinc-400 block">Prize Pool</span>
                      <span className="font-mono text-base font-bold text-white tabular-nums">
                        {trn.prizePool.toLocaleString('en-IN')} AC
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400 block">Entry Fee</span>
                      <span className="font-mono text-base font-bold text-purple-300 tabular-nums">
                        {trn.entryFee} AC
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-400 tabular-nums">
                      <span>Lobby Capacity</span>
                      <span>
                        {trn.filledSlots}/{trn.maxSlots} Slots
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-500 to-purple-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectTournament(trn)}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#1A1A26] hover:bg-rose-600 border border-white/10 hover:border-rose-500 text-sm font-semibold text-white transition-colors"
                  >
                    View &amp; Join Lobby
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

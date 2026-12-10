import React, { useMemo } from 'react';
import { Calendar, LogOut, ShieldCheck, Swords, Trophy, User, Wallet } from 'lucide-react';
import { PlayerAccount, Tournament, TournamentRegistration } from '../types/esports';
import { AppView } from './Navbar';

interface PlayerDashboardProps {
  currentUser: PlayerAccount | null;
  tournaments: Tournament[];
  registrations: TournamentRegistration[];
  onOpenAuth: () => void;
  onSignOut: () => void;
  onNavigate: (view: AppView) => void;
  onOpenTournament: (tournament: Tournament) => void;
}

export const PlayerDashboard: React.FC<PlayerDashboardProps> = ({
  currentUser,
  tournaments,
  registrations,
  onOpenAuth,
  onSignOut,
  onNavigate,
  onOpenTournament,
}) => {
  const myRegistrations = useMemo(() => {
    if (!currentUser) return [];
    return registrations.filter((r) => r.userId === currentUser.id);
  }, [registrations, currentUser]);

  const activeRegistrations = myRegistrations.filter((r) => r.status === 'registered');
  const pastRegistrations = myRegistrations.filter((r) => r.status === 'completed');

  if (!currentUser) {
    return (
      <div className="rounded-2xl bg-[#111119] border border-white/10 p-8 sm:p-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-950/60 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
          <User className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl font-bold text-white">Player Dashboard</h1>
        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          Sign in or register your IGN and Game UID to track active custom room credentials and tournament match history.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="min-h-[46px] px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Profile Header */}
      <div className="rounded-2xl bg-[#111119] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-purple-300">
            {currentUser.role === 'super_admin' ? 'Super Admin & Player Profile' : 'Verified Player Profile'} · UID {currentUser.uid}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            {currentUser.ign}
          </h1>
          <p className="text-sm text-zinc-400">
            {currentUser.email} · {currentUser.phone}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {currentUser.role === 'super_admin' && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-semibold text-white inline-flex items-center gap-2 whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" />
              Open Admin Console
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('wallet')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1A1A26] hover:bg-[#242434] border border-white/10 text-sm font-medium text-white inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Wallet className="w-4 h-4 text-purple-400" />
            Wallet
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1A1A26] hover:bg-rose-950/60 border border-white/10 hover:border-rose-500/40 text-sm font-medium text-zinc-200 inline-flex items-center gap-2 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Player Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block mb-1">Anime Coins</span>
          <span className="font-mono text-2xl font-bold text-purple-300 tabular-nums">
            {currentUser.animeCoins.toLocaleString('en-IN')} AC
          </span>
        </div>
        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block mb-1">Matches Played</span>
          <span className="font-mono text-2xl font-bold text-white tabular-nums">
            {currentUser.matchesPlayed}
          </span>
        </div>
        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block mb-1">Confirmed Wins</span>
          <span className="font-mono text-2xl font-bold text-rose-400 tabular-nums">
            {currentUser.wins}
          </span>
        </div>
        <div className="p-4 sm:p-5 rounded-xl bg-[#111119] border border-white/10">
          <span className="text-xs text-zinc-400 block mb-1">Active Entries</span>
          <span className="font-mono text-2xl font-bold text-white tabular-nums">
            {activeRegistrations.length}
          </span>
        </div>
      </div>

      {/* Active Registered Lobbies */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-white">
            Active Registered Tournaments
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('tournaments')}
            className="text-sm font-medium text-rose-400 hover:text-rose-300 min-h-[44px]"
          >
            Join Another Lobby
          </button>
        </div>

        {activeRegistrations.length === 0 ? (
          <div className="rounded-2xl bg-[#111119] border border-white/10 p-8 text-center space-y-3">
            <Swords className="w-7 h-7 text-zinc-500 mx-auto" />
            <p className="text-sm text-zinc-400">
              You have no active tournament registrations. Browse Free Fire, BGMI, Minecraft, or ScarFall 2.0 brackets to join.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('tournaments')}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white"
            >
              Browse Open Tournaments
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRegistrations.map((reg) => {
              const trn = tournaments.find((t) => t.id === reg.tournamentId);
              return (
                <div
                  key={reg.id}
                  className="rounded-2xl bg-[#111119] border border-white/10 p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-zinc-400">
                        {reg.gameName} · {reg.mode}
                      </p>
                      <h3 className="font-display text-xl font-bold text-white mt-0.5">
                        {reg.tournamentTitle}
                      </h3>
                    </div>
                    <span className="text-xs font-mono text-purple-300 tabular-nums shrink-0">
                      -{reg.entryFeePaid} AC
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#09090D] border border-white/10 text-xs">
                    <div>
                      <span className="text-zinc-400 block">Room ID</span>
                      <span className="font-mono font-semibold text-white">
                        {trn?.roomId || 'Pending Admin Drop'}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400 block">Room Password</span>
                      <span className="font-mono font-semibold text-white">
                        {trn?.roomPassword || 'TBA 15m prior'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>
                      IGN: {reg.ign} · UID: {reg.gameUid}
                    </span>
                    {trn && (
                      <button
                        type="button"
                        onClick={() => onOpenTournament(trn)}
                        className="text-rose-400 hover:text-rose-300 font-medium min-h-[36px]"
                      >
                        Match Details
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Tournament History */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Tournament History</h2>
        <div className="rounded-2xl bg-[#111119] border border-white/10 overflow-hidden">
          {pastRegistrations.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-400">
              Completed match placements and Anime Coin prize earnings will appear here.
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {pastRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">{reg.tournamentTitle}</p>
                    <p className="text-xs text-zinc-400 flex flex-wrap items-center gap-2">
                      <span>{reg.gameName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{reg.placement || 'Participated'}</span>
                      {typeof reg.kills === 'number' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{reg.kills} Kills</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3 h-3" />
                        {new Date(reg.registeredAt).toLocaleDateString('en-IN')}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-sm font-bold text-emerald-400 tabular-nums">
                    <Trophy className="w-4 h-4" />
                    +{reg.coinsWon || 0} AC Won
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

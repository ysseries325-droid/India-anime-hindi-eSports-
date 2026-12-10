import React from 'react';
import { Home, ShieldCheck, Swords, User, Users, Wallet } from 'lucide-react';
import { PlayerAccount } from '../types/esports';
import { AnimeCoinIcon, BrandEmblem } from './GameArtwork';

export type AppView = 'home' | 'tournaments' | 'players' | 'wallet' | 'dashboard' | 'admin';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  currentUser: PlayerAccount | null;
  onOpenAuth: () => void;
  pendingAdminCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  currentUser,
  onOpenAuth,
  pendingAdminCount,
}) => {
  const isAdmin = currentUser?.role === 'super_admin';

  const desktopLinks: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'tournaments', label: 'Tournaments' },
    { id: 'players', label: 'Players' },
    { id: 'wallet', label: 'Wallet' },
    isAdmin ? { id: 'admin', label: 'Super Admin' } : { id: 'dashboard', label: 'Dashboard' },
  ];

  const mobileTabs: { id: AppView; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'tournaments', label: 'Arena', icon: <Swords className="w-5 h-5" /> },
    { id: 'players', label: 'Players', icon: <Users className="w-5 h-5" /> },
    { id: 'wallet', label: 'Wallet', icon: <Wallet className="w-5 h-5" /> },
    isAdmin
      ? { id: 'admin', label: 'Admin', icon: <ShieldCheck className="w-5 h-5" /> }
      : { id: 'dashboard', label: 'Player', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <>
      {/* Top Bar: obeys 3-zone contract on desktop and <=52px sticky bar on mobile */}
      <header className="sticky top-0 z-40 h-13 md:h-16 bg-[#09090D]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-md"
          >
            <BrandEmblem className="w-7 h-7 shrink-0" />
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-wide text-white whitespace-nowrap shrink-0">
              INDIA ANIME HINDI ESPORTS
            </span>
          </button>

          {/* Zone 2: Clean text nav links (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6"
          >
            {desktopLinks.map((link) => {
              const active = activeView === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {link.label}
                  {link.id === 'admin' && pendingAdminCount > 0 && (
                    <span className="ml-1.5 text-xs font-mono text-rose-400 tabular-nums">
                      ({pendingAdminCount})
                    </span>
                  )}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-rose-500 to-purple-500" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={() => onNavigate('wallet')}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#161622] border border-white/10 hover:border-purple-500/60 text-sm font-medium text-white flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                <AnimeCoinIcon className="w-4 h-4 shrink-0" />
                <span className="font-mono font-semibold tabular-nums text-purple-300">
                  {currentUser.animeCoins.toLocaleString('en-IN')} AC
                </span>
                <span className="hidden sm:inline text-zinc-400">·</span>
                <span className="hidden sm:inline max-w-[110px] truncate text-zinc-200">
                  {currentUser.ign}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                Player Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (64px) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-[#0D0D14]/95 backdrop-blur-md border-t border-white/10"
      >
        <div className="grid h-full items-center grid-cols-5">
          {mobileTabs.map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`min-h-[44px] h-full flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                  active ? 'text-rose-400' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <div className="relative">
                  {tab.icon}
                  {tab.id === 'admin' && pendingAdminCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 text-[10px] font-mono font-bold text-rose-400 tabular-nums">
                      {pendingAdminCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

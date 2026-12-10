/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './components/HomeView';
import { AppView, Navbar } from './components/Navbar';
import { PlayerDashboard } from './components/PlayerDashboard';
import { PlayersView } from './components/PlayersView';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { TournamentsView } from './components/TournamentsView';
import { WalletView } from './components/WalletView';
import {
  adminAdjustCoins,
  adminCreatePlayer,
  createAdminTournament,
  deleteTournamentAdmin,
  getPendingWithdrawalTotal,
  loadPlatformState,
  registerForTournament,
  resetPlatformState,
  reviewWalletRequest,
  signInAccount,
  signOutAccount,
  signUpAccount,
  submitDepositRequest,
  submitWithdrawalRequest,
  updateTournamentAdmin,
} from './services/esportsRepository';
import { GameId, PlatformState, Tournament } from './types/esports';

export default function App() {
  const [state, setState] = useState<PlatformState>(() => loadPlatformState());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedGameFilter, setSelectedGameFilter] = useState<GameId | 'all'>('all');
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<
    'requests' | 'tournaments' | 'coins' | 'players'
  >('requests');

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId]
  );

  const selectedTournament = useMemo(
    () => state.tournaments.find((t) => t.id === selectedTournamentId) || null,
    [state.tournaments, selectedTournamentId]
  );

  const pendingAdminCount = useMemo(
    () => state.transactions.filter((t) => t.status === 'pending_verification').length,
    [state.transactions]
  );

  const pendingWithdrawalTotal = useMemo(() => {
    if (!currentUser) return 0;
    return getPendingWithdrawalTotal(state, currentUser.id);
  }, [state, currentUser]);

  const handleNavigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGame = (gameId: GameId) => {
    setSelectedGameFilter(gameId);
    handleNavigate('tournaments');
  };

  const handleSelectTournamentFromOutside = (trn: Tournament) => {
    setSelectedTournamentId(trn.id);
    handleNavigate('tournaments');
  };

  const handleSignIn = (identifier: string, password: string) => {
    const res = signInAccount(state, identifier, password);
    if (res.ok && res.data) {
      setState(res.data.state);
      if (res.data.user.role === 'super_admin') {
        setActiveView('admin');
      }
    }
    return { ok: res.ok, message: res.message };
  };

  const handleSignUp = (payload: Parameters<typeof signUpAccount>[1]) => {
    const res = signUpAccount(state, payload);
    if (res.ok && res.data) {
      setState(res.data.state);
      setActiveView('dashboard');
    }
    return { ok: res.ok, message: res.message };
  };

  const handleSignOut = () => {
    const next = signOutAccount(state);
    setState(next);
    if (activeView === 'admin') {
      setActiveView('home');
    }
  };

  const handleRegisterTournament = (payload: {
    tournamentId: string;
    ign: string;
    gameUid: string;
    teamName?: string;
  }) => {
    if (!currentUser) return { ok: false, message: 'Sign in required.' };
    const res = registerForTournament(state, {
      ...payload,
      userId: currentUser.id,
    });
    if (res.ok && res.data) {
      setState(res.data);
    }
    return { ok: res.ok, message: res.message };
  };

  const handleSubmitDeposit = (payload: {
    amount: number;
    method: string;
    referenceCode: string;
    note?: string;
  }) => {
    if (!currentUser) return { ok: false, message: 'Sign in required.' };
    const res = submitDepositRequest(state, { ...payload, userId: currentUser.id });
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleSubmitWithdrawal = (payload: {
    amount: number;
    method: string;
    destinationUpi: string;
    note?: string;
  }) => {
    if (!currentUser) return { ok: false, message: 'Sign in required.' };
    const res = submitWithdrawalRequest(state, { ...payload, userId: currentUser.id });
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleReviewWallet = (transactionId: string, decision: 'approved' | 'rejected') => {
    if (!currentUser) return { ok: false, message: 'Admin session required.' };
    const res = reviewWalletRequest(state, {
      transactionId,
      decision,
      adminIgn: currentUser.ign,
    });
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleAdjustCoins = (payload: {
    targetUserId: string;
    operation: 'credit' | 'debit';
    amount: number;
    reason: string;
  }) => {
    if (!currentUser) return { ok: false, message: 'Admin session required.' };
    const res = adminAdjustCoins(state, {
      ...payload,
      adminIgn: currentUser.ign,
    });
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleCreateTournament = (
    payload: Parameters<typeof createAdminTournament>[1]
  ) => {
    const res = createAdminTournament(state, payload);
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleUpdateTournament = (
    tournamentId: string,
    updates: Parameters<typeof updateTournamentAdmin>[2]
  ) => {
    const res = updateTournamentAdmin(state, tournamentId, updates);
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleDeleteTournament = (tournamentId: string) => {
    const res = deleteTournamentAdmin(state, tournamentId);
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleAdminCreatePlayer = (
    payload: Parameters<typeof adminCreatePlayer>[1]
  ) => {
    const res = adminCreatePlayer(state, payload);
    if (res.ok && res.data) setState(res.data);
    return { ok: res.ok, message: res.message };
  };

  const handleResetDemoData = () => {
    const fresh = resetPlatformState();
    setState(fresh);
    setActiveView('home');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090D] text-[#F4F4F8]">
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        pendingAdminCount={pendingAdminCount}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {activeView === 'home' && (
          <HomeView
            tournaments={state.tournaments}
            currentUser={currentUser}
            onSelectGame={handleSelectGame}
            onSelectTournament={handleSelectTournamentFromOutside}
            onNavigate={handleNavigate}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {activeView === 'tournaments' && (
          <TournamentsView
            tournaments={state.tournaments}
            registrations={state.registrations}
            currentUser={currentUser}
            selectedGameFilter={selectedGameFilter}
            onChangeGameFilter={setSelectedGameFilter}
            selectedTournament={selectedTournament}
            onSelectTournament={(t) => setSelectedTournamentId(t ? t.id : null)}
            onRegister={handleRegisterTournament}
            onOpenAuth={() => setIsAuthOpen(true)}
            onGoToWallet={() => handleNavigate('wallet')}
          />
        )}

        {activeView === 'players' && (
          <PlayersView
            users={state.users}
            currentUser={currentUser}
            onOpenAuth={() => setIsAuthOpen(true)}
            onAdminAddPlayer={() => {
              setAdminInitialTab('players');
              handleNavigate('admin');
            }}
          />
        )}

        {activeView === 'wallet' && (
          <WalletView
            currentUser={currentUser}
            transactions={state.transactions}
            pendingWithdrawalTotal={pendingWithdrawalTotal}
            onOpenAuth={() => setIsAuthOpen(true)}
            onSubmitDeposit={handleSubmitDeposit}
            onSubmitWithdrawal={handleSubmitWithdrawal}
          />
        )}

        {activeView === 'dashboard' && (
          <PlayerDashboard
            currentUser={currentUser}
            tournaments={state.tournaments}
            registrations={state.registrations}
            onOpenAuth={() => setIsAuthOpen(true)}
            onSignOut={handleSignOut}
            onNavigate={handleNavigate}
            onOpenTournament={handleSelectTournamentFromOutside}
          />
        )}

        {activeView === 'admin' && (
          <SuperAdminDashboard
            key={adminInitialTab}
            state={state}
            initialTab={adminInitialTab}
            onReviewWallet={handleReviewWallet}
            onAdjustCoins={handleAdjustCoins}
            onCreateTournament={handleCreateTournament}
            onUpdateTournament={handleUpdateTournament}
            onDeleteTournament={handleDeleteTournament}
            onCreatePlayer={handleAdminCreatePlayer}
            onOpenProfile={() => handleNavigate('dashboard')}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="hidden md:block border-t border-white/10 bg-[#09090D]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <span>INDIA ANIME HINDI ESPORTS · Competitive Mobile Arena</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('tournaments')}
              className="hover:text-zinc-300 transition-colors"
            >
              Tournaments
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('wallet')}
              className="hover:text-zinc-300 transition-colors"
            >
              Anime Coin Wallet
            </button>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="hover:text-zinc-300 transition-colors"
            >
              Account Access
            </button>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
      />
    </div>
  );
}

import React, { useState } from 'react';
import { AlertCircle, ShieldCheck, User, X } from 'lucide-react';
import { SUPPORTED_GAMES } from '../data/seedData';
import { GameId } from '../types/esports';
import { BrandEmblem } from './GameArtwork';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignIn: (identifier: string, password: string) => { ok: boolean; message: string };
  onSignUp: (payload: {
    email: string;
    phone: string;
    password: string;
    ign: string;
    uid: string;
    favoriteGame: GameId;
  }) => { ok: boolean; message: string };
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSignIn,
  onSignUp,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Signup fields
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [ign, setIgn] = useState('');
  const [uid, setUid] = useState('');
  const [favoriteGame, setFavoriteGame] = useState<GameId>('free_fire');
  const [signupPassword, setSignupPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = onSignIn(identifier, password);
    if (res.ok) {
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = onSignUp({
      email,
      phone,
      password: signupPassword,
      ign,
      uid,
      favoriteGame,
    });
    if (res.ok) {
      onClose();
    } else {
      setErrorMsg(res.message);
    }
  };

  const fillDemo = (role: 'player' | 'admin') => {
    setMode('signin');
    setErrorMsg(null);
    if (role === 'admin') {
      setIdentifier('admin@indiaanimehindi.gg');
      setPassword('admin123');
    } else {
      setIdentifier('aarav@player.gg');
      setPassword('player123');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full md:max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-[#111119] border border-white/15">
        <div className="md:hidden pt-3 pb-1">
          <div className="w-10 h-1.5 rounded-full bg-white/20 mx-auto" />
        </div>

        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandEmblem className="w-6 h-6 shrink-0" />
            <h2 id="auth-modal-title" className="font-display text-2xl font-bold text-white">
              {mode === 'signin' ? 'Player Sign In' : 'Create Player Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Segmented Mode Switch */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#09090D] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors ${
                mode === 'signin' ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors ${
                mode === 'signup' ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-sm text-rose-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-zinc-300">
                  Email, Phone, or In-Game Name (IGN)
                </span>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="aarav@player.gg"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-zinc-300">Password</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white transition-colors"
              >
                Sign In to Arena
              </button>

              {/* Quick Demo Credentials */}
              <div className="pt-4 border-t border-white/10 space-y-2.5">
                <p className="text-xs text-zinc-400">
                  Demo Access (Firebase Auth-ready local accounts):
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fillDemo('player')}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/10 hover:border-purple-500/50 text-xs font-medium text-zinc-200 flex items-center justify-center gap-1.5"
                  >
                    <User className="w-3.5 h-3.5 text-purple-400" />
                    Fill Player Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('admin')}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[#09090D] border border-white/10 hover:border-rose-500/50 text-xs font-medium text-zinc-200 flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
                    Fill Super Admin
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-300">In-Game Name (IGN)</span>
                  <input
                    type="text"
                    required
                    value={ign}
                    onChange={(e) => setIgn(e.target.value)}
                    placeholder="NarutoOP_IN"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-300">Primary Game UID</span>
                  <input
                    type="text"
                    required
                    value={uid}
                    onChange={(e) => setUid(e.target.value)}
                    placeholder="5120984412"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm font-mono text-white focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-300">Email Address</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="player@domain.in"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-300">Mobile Number</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm font-mono text-white focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Primary Esports Title</span>
                <select
                  value={favoriteGame}
                  onChange={(e) => setFavoriteGame(e.target.value as GameId)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
                >
                  {SUPPORTED_GAMES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-zinc-300">Password</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
                />
              </label>

              <p className="text-xs text-zinc-400">
                New player accounts start with 0 Anime Coins. Deposit via UPI in the Wallet whenever ready to join paid lobbies.
              </p>

              <button
                type="submit"
                className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white transition-colors"
              >
                Create Account (0 AC)
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

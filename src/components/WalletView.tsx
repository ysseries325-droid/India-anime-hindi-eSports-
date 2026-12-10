import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Info,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { PlayerAccount, WalletTransaction } from '../types/esports';
import { AnimeCoinIcon } from './GameArtwork';

const OFFICIAL_TREASURY_UPI = 'animesingh@fam';
const OFFICIAL_UPI_QR_URL = '/assets/aistudio/Screenshot_20261210_214637_ad861335.jpg';

interface WalletViewProps {
  currentUser: PlayerAccount | null;
  transactions: WalletTransaction[];
  pendingWithdrawalTotal: number;
  onOpenAuth: () => void;
  onSubmitDeposit: (payload: {
    amount: number;
    method: string;
    referenceCode: string;
    note?: string;
  }) => { ok: boolean; message: string };
  onSubmitWithdrawal: (payload: {
    amount: number;
    method: string;
    destinationUpi: string;
    note?: string;
  }) => { ok: boolean; message: string };
}

export const WalletView: React.FC<WalletViewProps> = ({
  currentUser,
  transactions,
  pendingWithdrawalTotal,
  onOpenAuth,
  onSubmitDeposit,
  onSubmitWithdrawal,
}) => {
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'ledger'>('deposit');

  // Deposit form state
  const [depositAmount, setDepositAmount] = useState('100');
  const [depositMethod, setDepositMethod] = useState('UPI / PhonePe');
  const [utrCode, setUtrCode] = useState('');
  const [depositNote, setDepositNote] = useState('');

  // Withdrawal form state
  const [withdrawAmount, setWithdrawAmount] = useState('200');
  const [withdrawMethod, setWithdrawMethod] = useState('UPI Transfer');
  const [destinationUpi, setDestinationUpi] = useState('');
  const [withdrawNote, setWithdrawNote] = useState('');

  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [qrError, setQrError] = useState(false);

  const userTransactions = useMemo(() => {
    if (!currentUser) return [];
    return transactions.filter((t) => t.userId === currentUser.id);
  }, [transactions, currentUser]);

  if (!currentUser) {
    return (
      <div className="rounded-2xl bg-[#111119] border border-white/10 p-8 sm:p-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-500/30 flex items-center justify-center mx-auto">
          <AnimeCoinIcon className="w-6 h-6" />
        </div>
        <h1 className="font-display text-3xl font-bold text-white">Anime Coin Wallet</h1>
        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          Sign in to inspect your Anime Coin balance, submit manual UPI deposit UTR references, or request verified prize withdrawals.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="min-h-[46px] px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white"
        >
          Sign In to Access Wallet
        </button>
      </div>
    );
  }

  const availableBalance = Math.max(0, currentUser.animeCoins - pendingWithdrawalTotal);

  const copyOfficialUpi = () => {
    navigator.clipboard?.writeText(OFFICIAL_TREASURY_UPI);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = onSubmitDeposit({
      amount: Number(depositAmount),
      method: depositMethod,
      referenceCode: utrCode,
      note: depositNote,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setUtrCode('');
      setDepositNote('');
    }
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = onSubmitWithdrawal({
      amount: Number(withdrawAmount),
      method: withdrawMethod,
      destinationUpi,
      note: withdrawNote,
    });
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setDestinationUpi('');
      setWithdrawNote('');
    }
  };

  const renderStatus = (status: WalletTransaction['status']) => {
    if (status === 'pending_verification') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
          <Clock className="w-3.5 h-3.5" />
          Pending Verification
        </span>
      );
    }
    if (status === 'approved' || status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {status === 'approved' ? 'Approved' : 'Completed'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-400">
        <XCircle className="w-3.5 h-3.5" />
        Rejected
      </span>
    );
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Anime Coin Wallet
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          1 Anime Coin (AC) = ₹1 INR · All deposits and withdrawals undergo manual Super Admin verification.
        </p>
      </div>

      {/* Balance Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#111119] border border-white/10 space-y-1.5">
          <span className="text-xs text-zinc-400 flex items-center gap-1.5">
            <AnimeCoinIcon className="w-4 h-4" />
            Total Wallet Balance
          </span>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {currentUser.animeCoins.toLocaleString('en-IN')} AC
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#111119] border border-white/10 space-y-1.5">
          <span className="text-xs text-zinc-400 block">Available to Spend / Withdraw</span>
          <p className="font-mono text-3xl font-bold text-purple-300 tabular-nums">
            {availableBalance.toLocaleString('en-IN')} AC
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#111119] border border-white/10 space-y-1.5">
          <span className="text-xs text-zinc-400 block">Locked in Pending Withdrawals</span>
          <p className="font-mono text-3xl font-bold text-amber-300 tabular-nums">
            {pendingWithdrawalTotal.toLocaleString('en-IN')} AC
          </p>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#111119] border border-white/10 gap-1">
        <button
          type="button"
          onClick={() => {
            setActiveTab('deposit');
            setFeedback(null);
          }}
          className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'deposit' ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Deposit Request
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('withdraw');
            setFeedback(null);
          }}
          className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'withdraw' ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Withdraw Request
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('ledger');
            setFeedback(null);
          }}
          className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === 'ledger' ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Ledger ({userTransactions.length})
        </button>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl text-sm flex items-start gap-3 ${
            feedback.ok
              ? 'bg-amber-950/35 border border-amber-500/40 text-amber-100'
              : 'bg-rose-950/40 border border-rose-500/40 text-rose-200'
          }`}
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-300" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Deposit Request Panel (No Fake Payment Confirmation) */}
      {activeTab === 'deposit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl bg-[#111119] border border-white/10 p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">
              Step 1: Manual UPI Transfer
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              Scan the QR code or send INR via any Indian UPI app to our official tournament treasury handle, then submit your 12-digit UTR reference ID for manual verification.
            </p>

            {/* Scannable UPI QR Code */}
            <div className="p-4 rounded-xl bg-[#09090D] border border-white/10 flex flex-col items-center gap-3">
              {!qrError ? (
                <div className="w-48 h-48 sm:w-52 sm:h-52 rounded-xl overflow-hidden bg-[#F5F2EB] p-1.5 border border-white/10">
                  <img
                    src={OFFICIAL_UPI_QR_URL}
                    alt={`UPI QR code for ${OFFICIAL_TREASURY_UPI}`}
                    referrerPolicy="no-referrer"
                    onError={() => setQrError(true)}
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              ) : (
                <div className="w-48 h-48 rounded-xl bg-[#161622] border border-white/10 flex items-center justify-center p-4 text-center text-xs text-zinc-400">
                  QR preview unavailable. Use UPI ID below.
                </div>
              )}

              <div className="flex items-center justify-between w-full gap-2 text-xs text-zinc-400">
                <span>Scan with FamApp, GPay, PhonePe, Paytm</span>
                <a
                  href={OFFICIAL_UPI_QR_URL}
                  download="animesingh-fam-upi-qr.jpg"
                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#1A1A26] hover:bg-[#232334] border border-white/10 text-xs font-medium text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save QR
                </a>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#09090D] border border-white/10 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs text-zinc-400 block">Official Treasury UPI ID</span>
                <span className="font-mono text-sm sm:text-base font-semibold text-white">
                  {OFFICIAL_TREASURY_UPI}
                </span>
              </div>
              <button
                type="button"
                onClick={copyOfficialUpi}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#1A1A26] hover:bg-[#232334] border border-white/10 text-xs font-medium text-white inline-flex items-center gap-1.5 shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedUpi ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-950/25 border border-purple-500/25 text-xs text-purple-200 flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-purple-300" />
              <span>
                Deposits are never auto-credited. Your wallet updates only after a Super Admin confirms the UTR in the bank statement.
              </span>
            </div>
          </div>

          <form
            onSubmit={handleDepositSubmit}
            className="lg:col-span-7 rounded-2xl bg-[#111119] border border-white/10 p-5 sm:p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-bold text-white">
              Step 2: Submit UTR Verification Request
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-zinc-300">
                  Amount Paid (INR / AC, min 50)
                </span>
                <input
                  type="number"
                  min={50}
                  step={1}
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-rose-500 font-mono text-sm text-white focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-zinc-300">Payment App Used</span>
                <select
                  value={depositMethod}
                  onChange={(e) => setDepositMethod(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-rose-500 text-sm text-white focus:outline-none"
                >
                  <option value="UPI / PhonePe">PhonePe UPI</option>
                  <option value="UPI / Google Pay">Google Pay</option>
                  <option value="UPI / Paytm">Paytm UPI</option>
                  <option value="BHIM / Bank UPI">BHIM / Other Bank UPI</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">
                UTR / Transaction Reference Number
              </span>
              <input
                type="text"
                required
                minLength={6}
                value={utrCode}
                onChange={(e) => setUtrCode(e.target.value)}
                placeholder="e.g. 634890127451"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-rose-500 font-mono text-sm text-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">
                Sender Name / Note (Optional)
              </span>
              <input
                type="text"
                value={depositNote}
                onChange={(e) => setDepositNote(e.target.value)}
                placeholder="Name on bank account for faster verification"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-rose-500 text-sm text-white focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-semibold text-white transition-colors"
            >
              Submit Deposit for Verification
            </button>
          </form>
        </div>
      )}

      {/* Withdrawal Request Panel */}
      {activeTab === 'withdraw' && (
        <form
          onSubmit={handleWithdrawSubmit}
          className="max-w-2xl rounded-2xl bg-[#111119] border border-white/10 p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-white">
              Request Anime Coin Withdrawal
            </h2>
            <p className="text-xs text-zinc-400">
              Minimum 100 AC · Available balance: {availableBalance.toLocaleString('en-IN')} AC
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Withdrawal Amount (AC)</span>
              <input
                type="number"
                min={100}
                max={Math.max(100, availableBalance)}
                step={1}
                required
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 font-mono text-sm text-white focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-zinc-300">Payout Method</span>
              <select
                value={withdrawMethod}
                onChange={(e) => setWithdrawMethod(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
              >
                <option value="UPI Transfer">UPI Transfer</option>
                <option value="Bank IMPS">Bank IMPS</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">
              Destination UPI ID or Account Handle
            </span>
            <input
              type="text"
              required
              value={destinationUpi}
              onChange={(e) => setDestinationUpi(e.target.value)}
              placeholder="e.g. playername@oksbi"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 font-mono text-sm text-white focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Account Holder Note (Optional)</span>
            <input
              type="text"
              value={withdrawNote}
              onChange={(e) => setWithdrawNote(e.target.value)}
              placeholder="Verified banking name"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#09090D] border border-white/15 focus:border-purple-500 text-sm text-white focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={availableBalance < 100}
            className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-sm font-semibold text-white transition-colors"
          >
            Submit Withdrawal Request
          </button>
        </form>
      )}

      {/* Transaction Ledger */}
      {activeTab === 'ledger' && (
        <div className="rounded-2xl bg-[#111119] border border-white/10 overflow-hidden">
          {userTransactions.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-400">
              No Anime Coin transactions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {userTransactions.map((tx) => {
                const isCredit =
                  tx.type === 'deposit' ||
                  tx.type === 'prize_payout' ||
                  tx.type === 'admin_credit';
                return (
                  <div
                    key={tx.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isCredit
                            ? 'bg-emerald-950/60 text-emerald-400'
                            : 'bg-rose-950/60 text-rose-400'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-white capitalize">
                          {tx.type.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {tx.note || tx.method}
                          {tx.referenceCode ? ` · Ref: ${tx.referenceCode}` : ''}
                        </p>
                        <p className="text-[11px] text-zinc-500 tabular-nums">
                          {new Date(tx.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 pl-12 sm:pl-0">
                      <span
                        className={`font-mono text-base font-bold tabular-nums ${
                          isCredit ? 'text-emerald-400' : 'text-zinc-100'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {tx.amount.toLocaleString('en-IN')} AC
                      </span>
                      {renderStatus(tx.status)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

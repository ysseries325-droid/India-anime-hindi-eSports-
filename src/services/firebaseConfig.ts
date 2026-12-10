/**
 * Firebase Integration Bridge for INDIA ANIME HINDI ESPORTS
 * ---------------------------------------------------------
 * This module centralizes Firestore collection paths and configuration hooks
 * so the frontend repository (`esportsRepository.ts`) can be switched from
 * localStorage persistence to live Firebase Auth + Cloud Firestore without
 * modifying any UI components.
 */

export const FIREBASE_COLLECTIONS = {
  USERS: 'users',
  TOURNAMENTS: 'tournaments',
  REGISTRATIONS: 'registrations',
  WALLET_TRANSACTIONS: 'wallet_transactions',
  AUDIT_LOGS: 'admin_audit_logs',
} as const;

export interface FirebaseBridgeConfig {
  mode: 'local_storage' | 'firebase';
  projectId?: string;
}

export const ACTIVE_BACKEND_CONFIG: FirebaseBridgeConfig = {
  mode: 'local_storage',
};

/**
 * Planned Firestore Security Rules mapping:
 * - users/{userId}: readable by owner or super_admin; animeCoins writable only by super_admin / Cloud Function
 * - tournaments/{tournamentId}: public read; write restricted to super_admin
 * - registrations/{regId}: create by authenticated user if balance >= entryFee; read by owner & super_admin
 * - wallet_transactions/{txId}: create deposit/withdrawal with status='pending_verification'; approve/reject restricted to super_admin
 */

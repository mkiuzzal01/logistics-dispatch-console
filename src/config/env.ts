import type { UserRole } from '../types/shipment';

export const DEFAULT_DRIVER_ID =
  import.meta.env.VITE_DEMO_DRIVER_UID?.trim() || 'demo-driver-uid';

export const DEMO_ACCOUNTS = {
  admin: {
    email: import.meta.env.VITE_ADMIN_EMAIL?.trim() || 'admin@dispatch.demo',
    password: import.meta.env.VITE_ADMIN_PASSWORD?.trim() || 'Admin@1234',
  },
  user: {
    email: import.meta.env.VITE_DRIVER_EMAIL?.trim() || 'driver@dispatch.demo',
    password: import.meta.env.VITE_DRIVER_PASSWORD?.trim() || 'Driver@1234',
  },
} as const;

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
} as const;

export const isFirebaseConfigured = Boolean(
  FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.authDomain &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.appId &&
    !FIREBASE_CONFIG.apiKey.startsWith('your_') &&
    !FIREBASE_CONFIG.projectId.startsWith('your-'),
);

export function resolveRoleFromEmail(email: string | null | undefined): UserRole {
  const normalized = (email ?? '').trim().toLowerCase();
  const configuredAdmin = DEMO_ACCOUNTS.admin.email.toLowerCase();
  if (normalized === configuredAdmin || normalized.startsWith('admin@')) {
    return 'admin';
  }
  return 'user';
}

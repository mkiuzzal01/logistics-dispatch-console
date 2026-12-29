import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { FIREBASE_CONFIG, isFirebaseConfigured } from '../config/env';
import type { AuthUser } from '../types/shipment';

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

// Lazily initialize Firebase Auth only when valid env credentials are configured.
export function getFirebaseAuth(): Auth | null {
  if (!isFirebaseConfigured) {
    return null;
  }

  if (!cachedAuth) {
    cachedApp =
      getApps().length > 0 ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    cachedAuth = getAuth(cachedApp);
  }

  return cachedAuth;
}

export function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName,
  };
}

export function mapFirebaseError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code?: unknown }).code);
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please verify your credentials and try again.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Contact your administrator.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network error while contacting Firebase Authentication.';
      case 'auth/invalid-api-key':
      case 'auth/configuration-not-found':
        return 'Firebase is not configured properly. Check your VITE_FIREBASE_* environment variables.';
      default:
        break;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Authentication failed. Please try again.';
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthUser> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error(
      'Firebase is not configured. Add your VITE_FIREBASE_* keys to .env and restart the server.',
    );
  }
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return toAuthUser(credential.user);
}

export async function signOutUser(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return;
  }
  await signOut(auth);
}

export function subscribeToAuthChanges(
  onUserChange: (user: AuthUser | null) => void,
): Unsubscribe {
  const auth = getFirebaseAuth();
  if (!auth) {
    onUserChange(null);
    return () => undefined;
  }

  return onAuthStateChanged(auth, (firebaseUser) => {
    onUserChange(firebaseUser ? toAuthUser(firebaseUser) : null);
  });
}

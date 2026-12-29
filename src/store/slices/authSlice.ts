import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { resolveRoleFromEmail } from '../../config/env';
import {
  mapFirebaseError,
  signInWithEmail,
  signOutUser,
} from '../../services/firebaseAuth';
import type { AuthUser, UserRole } from '../../types/shipment';

export interface AuthState {
  user: AuthUser | null;
  role: UserRole | null;
  initializing: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  role: null,
  initializing: true,
  loading: false,
  error: null,
};

export const loginUser = createAsyncThunk<
  AuthUser,
  { email: string; password: string },
  { rejectValue: string }
>('auth/loginUser', async ({ email, password }, { rejectWithValue }) => {
  try {
    return await signInWithEmail(email.trim(), password);
  } catch (error) {
    return rejectWithValue(mapFirebaseError(error));
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await signOutUser();
    } catch (error) {
      return rejectWithValue(mapFirebaseError(error));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthSession(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
      state.role = action.payload
        ? resolveRoleFromEmail(action.payload.email)
        : null;
      state.initializing = false;
      state.loading = false;
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.role = resolveRoleFromEmail(action.payload.email);
        state.loading = false;
        state.initializing = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unable to sign in.';
      })
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.role = null;
        state.loading = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Unable to sign out.';
      });
  },
});

export const { setAuthSession, clearAuthError } = authSlice.actions;
export default authSlice.reducer;

import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  loadShipmentsState,
  saveShipmentsState,
  SHIPMENTS_STORAGE_KEY,
} from './persistence';
import authReducer from './slices/authSlice';
import shipmentsReducer, {
  hydrateFromStorage,
  shipmentsAdapter,
} from './slices/shipmentsSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  shipments: shipmentsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}

export const store = createAppStore();

export type AppDispatch = typeof store.dispatch;

const shipmentsSelectors = shipmentsAdapter.getSelectors();
let lastPersistedSync: string | null = store.getState().shipments.lastSyncedAt;

// Persist shipment changes to localStorage only when sync timestamp advances.
store.subscribe(() => {
  const { shipments } = store.getState();
  if (!shipments.seeded || shipments.lastSyncedAt === lastPersistedSync) {
    return;
  }

  lastPersistedSync = shipments.lastSyncedAt;
  saveShipmentsState({
    shipments: shipmentsSelectors.selectAll(shipments),
    activeDriverId: shipments.activeDriverId,
    lastSyncedAt: shipments.lastSyncedAt,
  });
});

// Sync shipment updates across browser tabs via storage events.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== SHIPMENTS_STORAGE_KEY) {
      return;
    }
    const latest = loadShipmentsState();
    if (latest && latest.lastSyncedAt !== lastPersistedSync) {
      lastPersistedSync = latest.lastSyncedAt;
      store.dispatch(hydrateFromStorage(latest));
    }
  });
}

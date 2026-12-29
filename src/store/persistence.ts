import type { Shipment } from '../types/shipment';

export const SHIPMENTS_STORAGE_KEY = 'dispatchflow_shipments_v1';

export interface PersistedShipmentsPayload {
  shipments: Shipment[];
  activeDriverId: string;
  lastSyncedAt: string | null;
}

export function loadShipmentsState(): PersistedShipmentsPayload | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(SHIPMENTS_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedShipmentsPayload>;
    if (!Array.isArray(parsed.shipments) || parsed.shipments.length === 0) {
      return null;
    }

    return {
      shipments: parsed.shipments,
      activeDriverId:
        typeof parsed.activeDriverId === 'string' && parsed.activeDriverId
          ? parsed.activeDriverId
          : 'demo-driver-uid',
      lastSyncedAt:
        typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return null;
  }
}

export function saveShipmentsState(payload: PersistedShipmentsPayload): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(SHIPMENTS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private browsing write failures.
  }
}

export function clearShipmentsStorage(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.removeItem(SHIPMENTS_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

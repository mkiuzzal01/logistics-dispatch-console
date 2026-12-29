import {
  createAsyncThunk,
  createEntityAdapter,
  createSlice,
  type EntityState,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { DEFAULT_DRIVER_ID } from '../../config/env';
import { fetchAndMergeShipments } from '../../services/dummyJsonService';
import type {
  Shipment,
  ShipmentFilters,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import {
  clearShipmentsStorage,
  loadShipmentsState,
  type PersistedShipmentsPayload,
} from '../persistence';

export const shipmentsAdapter = createEntityAdapter<Shipment>();

export interface ShipmentsExtraState {
  activeDriverId: string;
  seeded: boolean;
  loading: boolean;
  error: string | null;
  lastSyncedAt: string | null;
  filters: ShipmentFilters;
}

export type ShipmentsState = EntityState<Shipment, string> & ShipmentsExtraState;

const defaultFilters: ShipmentFilters = {
  search: '',
  status: 'All',
  priority: 'All',
  city: 'All',
};

function createInitialState(): ShipmentsState {
  const persisted = loadShipmentsState();
  const baseState = shipmentsAdapter.getInitialState<ShipmentsExtraState>({
    activeDriverId: persisted?.activeDriverId ?? DEFAULT_DRIVER_ID,
    seeded: Boolean(persisted && persisted.shipments.length > 0),
    loading: false,
    error: null,
    lastSyncedAt: persisted?.lastSyncedAt ?? null,
    filters: defaultFilters,
  });

  if (persisted && persisted.shipments.length > 0) {
    return shipmentsAdapter.setAll(baseState, persisted.shipments);
  }

  return baseState;
}

function getOrderedAssignedIds(state: ShipmentsState): string[] {
  return state.ids
    .map((id) => state.entities[id])
    .filter(
      (item): item is Shipment =>
        Boolean(item) &&
        item.assignedDriverId === state.activeDriverId &&
        item.status !== 'Unassigned',
    )
    .sort((a, b) => a.routeOrder - b.routeOrder)
    .map((item) => item.id);
}

// Maintain contiguous 1-based routeOrder indices after DnD or unassignment.
function normalizeRouteOrders(state: ShipmentsState, orderedIds: string[]): void {
  orderedIds.forEach((id, index) => {
    const entity = state.entities[id];
    if (entity) {
      entity.routeOrder = index + 1;
    }
  });
}

export const seedShipments = createAsyncThunk<
  Shipment[],
  boolean | undefined,
  {
    state: { shipments: ShipmentsState };
    rejectValue: string;
  }
>(
  'shipments/seedShipments',
  async (_, { getState, rejectWithValue, signal }) => {
    try {
      const driverId = getState().shipments.activeDriverId;
      return await fetchAndMergeShipments(driverId, signal);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return rejectWithValue('Shipment seeding cancelled.');
      }
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : 'Failed to load shipments from DummyJSON.',
      );
    }
  },
  {
    // Avoid re-fetching DummyJSON when state is already hydrated from localStorage.
    condition: (force, { getState }) => {
      if (force) {
        return true;
      }
      const { seeded, loading, ids } = getState().shipments;
      if (loading) {
        return false;
      }
      return !(seeded && ids.length > 0);
    },
  },
);

const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState: createInitialState,
  reducers: {
    // Reassign default demo driver stops to the logged-in driver's Firebase UID.
    reconcileDriverOwnership(state, action: PayloadAction<{ uid: string }>) {
      const nextDriverId = action.payload.uid;
      const previousDriverId = state.activeDriverId;
      if (!nextDriverId || nextDriverId === previousDriverId) {
        return;
      }

      for (const id of state.ids) {
        const entity = state.entities[id];
        if (
          entity &&
          (entity.assignedDriverId === previousDriverId ||
            entity.assignedDriverId === DEFAULT_DRIVER_ID)
        ) {
          entity.assignedDriverId = nextDriverId;
        }
      }
      state.activeDriverId = nextDriverId;
      state.lastSyncedAt = new Date().toISOString();
    },

    assignShipmentToDriver(
      state,
      action: PayloadAction<{ shipmentId: string; targetIndex?: number }>,
    ) {
      const { shipmentId, targetIndex } = action.payload;
      const target = state.entities[shipmentId];
      if (!target) {
        return;
      }

      const orderedIds = getOrderedAssignedIds(state).filter(
        (id) => id !== shipmentId,
      );

      target.assignedDriverId = state.activeDriverId;
      target.status = 'Out for Delivery';
      target.driverNote = '';

      if (
        typeof targetIndex === 'number' &&
        targetIndex >= 0 &&
        targetIndex <= orderedIds.length
      ) {
        orderedIds.splice(targetIndex, 0, shipmentId);
      } else {
        orderedIds.push(shipmentId);
      }

      normalizeRouteOrders(state, orderedIds);
      state.lastSyncedAt = new Date().toISOString();
    },

    unassignShipment(state, action: PayloadAction<{ shipmentId: string }>) {
      const { shipmentId } = action.payload;
      const target = state.entities[shipmentId];
      if (!target) {
        return;
      }

      target.assignedDriverId = null;
      target.routeOrder = 0;
      target.status = 'Unassigned';
      target.driverNote = '';

      const remainingIds = getOrderedAssignedIds(state);
      normalizeRouteOrders(state, remainingIds);
      state.lastSyncedAt = new Date().toISOString();
    },

    reorderDriverRoute(
      state,
      action: PayloadAction<{ activeId: string; overId: string }>,
    ) {
      const { activeId, overId } = action.payload;
      if (activeId === overId) {
        return;
      }

      const orderedIds = getOrderedAssignedIds(state);
      const oldIndex = orderedIds.indexOf(activeId);
      const newIndex = orderedIds.indexOf(overId);
      if (oldIndex === -1 || newIndex === -1) {
        return;
      }

      const [moved] = orderedIds.splice(oldIndex, 1);
      orderedIds.splice(newIndex, 0, moved);
      normalizeRouteOrders(state, orderedIds);
      state.lastSyncedAt = new Date().toISOString();
    },

    updateShipmentPriority(
      state,
      action: PayloadAction<{
        shipmentId: string;
        priority: ShipmentPriority;
      }>,
    ) {
      const entity = state.entities[action.payload.shipmentId];
      if (!entity) {
        return;
      }
      entity.priority = action.payload.priority;
      state.lastSyncedAt = new Date().toISOString();
    },

    updateShipmentStatus(
      state,
      action: PayloadAction<{
        shipmentId: string;
        status: ShipmentStatus;
        driverNote?: string;
      }>,
    ) {
      const { shipmentId, status, driverNote } = action.payload;
      const entity = state.entities[shipmentId];
      if (!entity) {
        return;
      }

      if (status === 'Unassigned') {
        entity.assignedDriverId = null;
        entity.routeOrder = 0;
        entity.status = 'Unassigned';
        entity.driverNote = '';
        normalizeRouteOrders(state, getOrderedAssignedIds(state));
      } else {
        if (!entity.assignedDriverId) {
          const orderedIds = getOrderedAssignedIds(state);
          entity.assignedDriverId = state.activeDriverId;
          entity.routeOrder = orderedIds.length + 1;
        }
        entity.status = status;
        if (typeof driverNote === 'string') {
          entity.driverNote = driverNote.trim();
        } else if (status !== 'Failed') {
          entity.driverNote = '';
        }
      }

      state.lastSyncedAt = new Date().toISOString();
    },

    markStopDelivered(state, action: PayloadAction<{ shipmentId: string }>) {
      const entity = state.entities[action.payload.shipmentId];
      if (!entity) {
        return;
      }
      entity.status = 'Delivered';
      entity.driverNote = '';
      state.lastSyncedAt = new Date().toISOString();
    },

    markStopFailed(
      state,
      action: PayloadAction<{ shipmentId: string; driverNote: string }>,
    ) {
      const entity = state.entities[action.payload.shipmentId];
      if (!entity) {
        return;
      }
      entity.status = 'Failed';
      entity.driverNote = action.payload.driverNote.trim();
      state.lastSyncedAt = new Date().toISOString();
    },

    setSearchFilter(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
    },

    setStatusFilter(state, action: PayloadAction<ShipmentStatus | 'All'>) {
      state.filters.status = action.payload;
    },

    setPriorityFilter(state, action: PayloadAction<ShipmentPriority | 'All'>) {
      state.filters.priority = action.payload;
    },

    setCityFilter(state, action: PayloadAction<string>) {
      state.filters.city = action.payload;
    },

    resetFilters(state) {
      state.filters = defaultFilters;
    },

    hydrateFromStorage(
      state,
      action: PayloadAction<PersistedShipmentsPayload>,
    ) {
      state.activeDriverId = action.payload.activeDriverId;
      state.lastSyncedAt = action.payload.lastSyncedAt;
      state.seeded = action.payload.shipments.length > 0;
      shipmentsAdapter.setAll(state, action.payload.shipments);
    },

    resetAllShipmentsState(state) {
      clearShipmentsStorage();
      shipmentsAdapter.removeAll(state);
      state.seeded = false;
      state.error = null;
      state.lastSyncedAt = null;
      state.filters = defaultFilters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(seedShipments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(seedShipments.fulfilled, (state, action) => {
        shipmentsAdapter.setAll(state, action.payload);
        state.seeded = true;
        state.loading = false;
        state.error = null;
        state.lastSyncedAt = new Date().toISOString();
      })
      .addCase(seedShipments.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? 'Unable to seed initial shipments from DummyJSON.';
      });
  },
});

export const {
  reconcileDriverOwnership,
  assignShipmentToDriver,
  unassignShipment,
  reorderDriverRoute,
  updateShipmentPriority,
  updateShipmentStatus,
  markStopDelivered,
  markStopFailed,
  setSearchFilter,
  setStatusFilter,
  setPriorityFilter,
  setCityFilter,
  resetFilters,
  hydrateFromStorage,
  resetAllShipmentsState,
} = shipmentsSlice.actions;

export default shipmentsSlice.reducer;

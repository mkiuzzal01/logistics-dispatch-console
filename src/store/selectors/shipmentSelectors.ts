import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import type {
  AdminChartData,
  AdminMisKpis,
  CityVolumePoint,
  DriverKpis,
  PriorityBreakdownPoint,
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import { shipmentsAdapter } from '../slices/shipmentsSlice';

const baseSelectors = shipmentsAdapter.getSelectors<RootState>(
  (state) => state.shipments,
);

export const selectAllShipments = baseSelectors.selectAll;
export const selectShipmentById = baseSelectors.selectById;
export const selectShipmentIds = baseSelectors.selectIds;

export const selectShipmentsMeta = (state: RootState) => ({
  seeded: state.shipments.seeded,
  loading: state.shipments.loading,
  error: state.shipments.error,
  activeDriverId: state.shipments.activeDriverId,
  lastSyncedAt: state.shipments.lastSyncedAt,
});

export const selectShipmentFilters = (state: RootState) =>
  state.shipments.filters;

export const selectActiveDriverId = (state: RootState) =>
  state.shipments.activeDriverId;

export const selectUnassignedShipments = createSelector(
  [selectAllShipments],
  (shipments): Shipment[] =>
    shipments.filter(
      (item) => item.status === 'Unassigned' || item.assignedDriverId === null,
    ),
);

export const selectAssignedDriverShipments = createSelector(
  [selectAllShipments, selectActiveDriverId],
  (shipments, activeDriverId): Shipment[] =>
    shipments
      .filter(
        (item) =>
          item.assignedDriverId === activeDriverId &&
          item.status !== 'Unassigned',
      )
      .sort((a, b) => {
        if (a.routeOrder !== b.routeOrder) {
          return a.routeOrder - b.routeOrder;
        }
        return a.trackingId.localeCompare(b.trackingId);
      }),
);

export const selectDriverKpis = createSelector(
  [selectAssignedDriverShipments],
  (assigned): DriverKpis => {
    let completedCount = 0;
    let failedCount = 0;
    let remainingCod = 0;
    let collectedCod = 0;

    for (const stop of assigned) {
      if (stop.status === 'Delivered') {
        completedCount += 1;
        collectedCod += stop.codAmount;
      } else if (stop.status === 'Failed') {
        failedCount += 1;
      } else if (stop.status === 'Out for Delivery') {
        remainingCod += stop.codAmount;
      }
    }

    const assignedCount = assigned.length;
    const progressPercent =
      assignedCount > 0 ? Math.round((completedCount / assignedCount) * 100) : 0;

    return {
      assignedCount,
      completedCount,
      failedCount,
      remainingCod: Number(remainingCod.toFixed(2)),
      collectedCod: Number(collectedCod.toFixed(2)),
      progressPercent,
    };
  },
);

export const selectAdminMisKpis = createSelector(
  [selectAllShipments],
  (shipments): AdminMisKpis => {
    let unassignedCount = 0;
    let outForDeliveryCount = 0;
    let deliveredCount = 0;
    let failedCount = 0;
    let expressCount = 0;
    let fragileCount = 0;
    let totalCodValue = 0;
    let collectedCodValue = 0;
    let pendingCodValue = 0;

    for (const shipment of shipments) {
      totalCodValue += shipment.codAmount;

      if (shipment.priority === 'Express') {
        expressCount += 1;
      } else if (shipment.priority === 'Fragile') {
        fragileCount += 1;
      }

      switch (shipment.status) {
        case 'Unassigned':
          unassignedCount += 1;
          break;
        case 'Out for Delivery':
          outForDeliveryCount += 1;
          pendingCodValue += shipment.codAmount;
          break;
        case 'Delivered':
          deliveredCount += 1;
          collectedCodValue += shipment.codAmount;
          break;
        case 'Failed':
          failedCount += 1;
          break;
      }
    }

    const totalShipments = shipments.length;
    const dispatchedCount = totalShipments - unassignedCount;
    const resolvedCount = deliveredCount + failedCount;

    return {
      totalShipments,
      unassignedCount,
      outForDeliveryCount,
      deliveredCount,
      failedCount,
      expressCount,
      fragileCount,
      dispatchRatePercent:
        totalShipments > 0
          ? Math.round((dispatchedCount / totalShipments) * 100)
          : 0,
      deliveryCompletionPercent:
        resolvedCount > 0
          ? Math.round((deliveredCount / resolvedCount) * 100)
          : 0,
      totalCodValue: Number(totalCodValue.toFixed(2)),
      collectedCodValue: Number(collectedCodValue.toFixed(2)),
      pendingCodValue: Number(pendingCodValue.toFixed(2)),
    };
  },
);

const STATUS_CHART_ORDER: Array<{ status: ShipmentStatus; color: string }> = [
  { status: 'Unassigned', color: '#94A3B8' },
  { status: 'Out for Delivery', color: '#0284C7' },
  { status: 'Delivered', color: '#16A34A' },
  { status: 'Failed', color: '#DC2626' },
];

const PRIORITY_CHART_ORDER: ShipmentPriority[] = [
  'Express',
  'Fragile',
  'Standard',
];

export const selectAdminChartData = createSelector(
  [selectAllShipments],
  (shipments): AdminChartData => {
    const statusCount = new Map<ShipmentStatus, number>();
    const priorityMap = new Map<ShipmentPriority, PriorityBreakdownPoint>();
    const cityMap = new Map<string, CityVolumePoint>();

    for (const p of PRIORITY_CHART_ORDER) {
      priorityMap.set(p, {
        priority: p,
        count: 0,
        codTotal: 0,
        unassignedCount: 0,
        dispatchedCount: 0,
      });
    }

    for (const shipment of shipments) {
      statusCount.set(
        shipment.status,
        (statusCount.get(shipment.status) ?? 0) + 1,
      );

      const priorityEntry = priorityMap.get(shipment.priority);
      if (priorityEntry) {
        priorityEntry.count += 1;
        priorityEntry.codTotal = Number(
          (priorityEntry.codTotal + shipment.codAmount).toFixed(2),
        );
        if (shipment.status === 'Unassigned') {
          priorityEntry.unassignedCount += 1;
        } else {
          priorityEntry.dispatchedCount += 1;
        }
      }

      const city = shipment.recipient.address.city || 'Unknown';
      const cityEntry = cityMap.get(city) ?? { city, count: 0, codTotal: 0 };
      cityEntry.count += 1;
      cityEntry.codTotal = Number(
        (cityEntry.codTotal + shipment.codAmount).toFixed(2),
      );
      cityMap.set(city, cityEntry);
    }

    const statusSlices = STATUS_CHART_ORDER.map(({ status, color }) => ({
      id: status,
      label: status,
      value: statusCount.get(status) ?? 0,
      color,
    }));

    const priorityBreakdown = PRIORITY_CHART_ORDER.map(
      (priority) => priorityMap.get(priority)!,
    );

    const topCities = Array.from(cityMap.values())
      .sort((a, b) => {
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        return b.codTotal - a.codTotal;
      })
      .slice(0, 6);

    return {
      statusSlices,
      priorityBreakdown,
      topCities,
    };
  },
);

export const selectAvailableCities = createSelector(
  [selectAllShipments],
  (shipments): string[] => {
    const citySet = new Set<string>();
    for (const shipment of shipments) {
      if (shipment.recipient.address.city) {
        citySet.add(shipment.recipient.address.city);
      }
    }
    return Array.from(citySet).sort((a, b) => a.localeCompare(b));
  },
);

export const selectFilteredShipments = createSelector(
  [selectAllShipments, selectShipmentFilters],
  (shipments, filters): Shipment[] => {
    const query = filters.search.trim().toLowerCase();

    return shipments.filter((shipment) => {
      if (filters.status !== 'All' && shipment.status !== filters.status) {
        return false;
      }
      if (filters.priority !== 'All' && shipment.priority !== filters.priority) {
        return false;
      }
      if (
        filters.city !== 'All' &&
        shipment.recipient.address.city !== filters.city
      ) {
        return false;
      }
      if (query) {
        const matchesTracking = shipment.trackingId
          .toLowerCase()
          .includes(query);
        const matchesRecipient = shipment.recipient.fullName
          .toLowerCase()
          .includes(query);
        const matchesCompany = shipment.recipient.companyName
          .toLowerCase()
          .includes(query);
        if (!matchesTracking && !matchesRecipient && !matchesCompany) {
          return false;
        }
      }
      return true;
    });
  },
);

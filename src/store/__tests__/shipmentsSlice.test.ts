import { describe, expect, it } from 'vitest';
import { createAppStore } from '../index';
import {
  selectAdminChartData,
  selectAdminMisKpis,
  selectAssignedDriverShipments,
  selectAvailableCities,
  selectDriverKpis,
  selectFilteredShipments,
  selectUnassignedShipments,
} from '../selectors/shipmentSelectors';
import {
  assignShipmentToDriver,
  hydrateFromStorage,
  markStopDelivered,
  markStopFailed,
  reconcileDriverOwnership,
  reorderDriverRoute,
  setCityFilter,
  setPriorityFilter,
  setSearchFilter,
  setStatusFilter,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../slices/shipmentsSlice';
import type { Shipment } from '../../types/shipment';

function buildFixtureShipments(): Shipment[] {
  return [
    {
      id: 'TRK-1001',
      trackingId: 'TRK-1001',
      assignedDriverId: 'demo-driver-uid',
      routeOrder: 1,
      status: 'Out for Delivery',
      priority: 'Express',
      driverNote: '',
      codAmount: 200,
      totalQuantity: 2,
      recipient: {
        id: 1,
        firstName: 'Liam',
        lastName: 'Martinez',
        fullName: 'Liam Martinez',
        phone: '+1 555-0101',
        companyName: 'Northstar Co',
        address: {
          address: '742 Evergreen Terrace',
          city: 'Springfield',
          state: 'IL',
          postalCode: '62704',
        },
      },
      products: [
        {
          id: 1,
          title: 'Mechanical Keyboard',
          price: 100,
          quantity: 2,
          total: 200,
          discountedTotal: 200,
        },
      ],
    },
    {
      id: 'TRK-1002',
      trackingId: 'TRK-1002',
      assignedDriverId: 'demo-driver-uid',
      routeOrder: 2,
      status: 'Out for Delivery',
      priority: 'Standard',
      driverNote: '',
      codAmount: 150,
      totalQuantity: 1,
      recipient: {
        id: 2,
        firstName: 'Olivia',
        lastName: 'Davis',
        fullName: 'Olivia Davis',
        phone: '+1 555-0102',
        companyName: 'Apex Retail',
        address: {
          address: '9102 Sunset Blvd',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
        },
      },
      products: [
        {
          id: 2,
          title: 'USB-C Hub',
          price: 150,
          quantity: 1,
          total: 150,
          discountedTotal: 150,
        },
      ],
    },
    {
      id: 'TRK-1003',
      trackingId: 'TRK-1003',
      assignedDriverId: null,
      routeOrder: 0,
      status: 'Unassigned',
      priority: 'Fragile',
      driverNote: '',
      codAmount: 95,
      totalQuantity: 1,
      recipient: {
        id: 3,
        firstName: 'Ava',
        lastName: 'Thompson',
        fullName: 'Ava Thompson',
        phone: '+1 555-0103',
        companyName: 'Bluepeak Labs',
        address: {
          address: '221B Baker Street',
          city: 'Chicago',
          state: 'IL',
          postalCode: '60601',
        },
      },
      products: [
        {
          id: 3,
          title: 'Glass Carafe',
          price: 95,
          quantity: 1,
          total: 95,
          discountedTotal: 95,
        },
      ],
    },
  ];
}

function setupHydratedStore() {
  const store = createAppStore();
  store.dispatch(
    hydrateFromStorage({
      shipments: buildFixtureShipments(),
      activeDriverId: 'demo-driver-uid',
      lastSyncedAt: '2026-12-29T10:00:00.000Z',
    }),
  );
  return store;
}

describe('shipmentsSlice and memoized selectors', () => {
  it('computes driver KPIs and cross-container dispatch assignment accurately', () => {
    const store = setupHydratedStore();

    expect(selectUnassignedShipments(store.getState())).toHaveLength(1);
    expect(selectDriverKpis(store.getState())).toEqual({
      assignedCount: 2,
      completedCount: 0,
      failedCount: 0,
      remainingCod: 350,
      collectedCod: 0,
      progressPercent: 0,
    });

    store.dispatch(assignShipmentToDriver({ shipmentId: 'TRK-1003' }));

    const assigned = selectAssignedDriverShipments(store.getState());
    expect(assigned.map((s) => [s.id, s.routeOrder, s.status])).toEqual([
      ['TRK-1001', 1, 'Out for Delivery'],
      ['TRK-1002', 2, 'Out for Delivery'],
      ['TRK-1003', 3, 'Out for Delivery'],
    ]);
    expect(selectDriverKpis(store.getState()).remainingCod).toBe(445);
  });

  it('reorders driver route stops and updates routeOrder indices cleanly', () => {
    const store = setupHydratedStore();
    store.dispatch(assignShipmentToDriver({ shipmentId: 'TRK-1003' }));

    store.dispatch(
      reorderDriverRoute({ activeId: 'TRK-1003', overId: 'TRK-1001' }),
    );

    const assigned = selectAssignedDriverShipments(store.getState());
    expect(assigned.map((s) => [s.id, s.routeOrder])).toEqual([
      ['TRK-1003', 1],
      ['TRK-1001', 2],
      ['TRK-1002', 3],
    ]);
  });

  it('updates KPIs when stops are marked Delivered or Failed with driverNote', () => {
    const store = setupHydratedStore();

    store.dispatch(markStopDelivered({ shipmentId: 'TRK-1001' }));
    store.dispatch(
      markStopFailed({
        shipmentId: 'TRK-1002',
        driverNote: 'Customer unavailable',
      }),
    );

    expect(selectDriverKpis(store.getState())).toEqual({
      assignedCount: 2,
      completedCount: 1,
      failedCount: 1,
      remainingCod: 0,
      collectedCod: 200,
      progressPercent: 50,
    });
    expect(store.getState().shipments.entities['TRK-1002']?.driverNote).toBe(
      'Customer unavailable',
    );
  });

  it('re-indexes routeOrder on unassign and handles inline table updates', () => {
    const store = setupHydratedStore();

    store.dispatch(unassignShipment({ shipmentId: 'TRK-1001' }));
    const assignedAfterUnassign = selectAssignedDriverShipments(store.getState());
    expect(assignedAfterUnassign.map((s) => [s.id, s.routeOrder])).toEqual([
      ['TRK-1002', 1],
    ]);

    store.dispatch(
      updateShipmentPriority({ shipmentId: 'TRK-1003', priority: 'Express' }),
    );
    expect(store.getState().shipments.entities['TRK-1003']?.priority).toBe(
      'Express',
    );

    store.dispatch(
      updateShipmentStatus({
        shipmentId: 'TRK-1003',
        status: 'Out for Delivery',
      }),
    );
    expect(
      store.getState().shipments.entities['TRK-1003']?.assignedDriverId,
    ).toBe('demo-driver-uid');
  });

  it('reconciles default driver assignments to real Firebase UID on driver login', () => {
    const store = setupHydratedStore();
    store.dispatch(reconcileDriverOwnership({ uid: 'firebase-driver-99' }));

    expect(store.getState().shipments.activeDriverId).toBe(
      'firebase-driver-99',
    );
    expect(selectAssignedDriverShipments(store.getState())).toHaveLength(2);
  });

  it('filters shipments across search, status, priority, and city selectors', () => {
    const store = setupHydratedStore();

    expect(selectAvailableCities(store.getState())).toEqual([
      'Austin',
      'Chicago',
      'Springfield',
    ]);

    store.dispatch(setSearchFilter('martinez'));
    expect(
      selectFilteredShipments(store.getState()).map((s) => s.trackingId),
    ).toEqual(['TRK-1001']);

    store.dispatch(setSearchFilter(''));
    store.dispatch(setStatusFilter('Unassigned'));
    store.dispatch(setPriorityFilter('Fragile'));
    store.dispatch(setCityFilter('Chicago'));

    expect(
      selectFilteredShipments(store.getState()).map((s) => s.trackingId),
    ).toEqual(['TRK-1003']);
  });

  it('computes admin MIS KPIs across portfolio counts, SLA rate, and COD exposure', () => {
    const store = setupHydratedStore();

    expect(selectAdminMisKpis(store.getState())).toEqual({
      totalShipments: 3,
      unassignedCount: 1,
      outForDeliveryCount: 2,
      deliveredCount: 0,
      failedCount: 0,
      expressCount: 1,
      fragileCount: 1,
      dispatchRatePercent: 67,
      deliveryCompletionPercent: 0,
      totalCodValue: 445,
      collectedCodValue: 0,
      pendingCodValue: 350,
    });

    store.dispatch(markStopDelivered({ shipmentId: 'TRK-1001' }));
    store.dispatch(
      markStopFailed({
        shipmentId: 'TRK-1002',
        driverNote: 'Gate locked',
      }),
    );

    expect(selectAdminMisKpis(store.getState())).toEqual({
      totalShipments: 3,
      unassignedCount: 1,
      outForDeliveryCount: 0,
      deliveredCount: 1,
      failedCount: 1,
      expressCount: 1,
      fragileCount: 1,
      dispatchRatePercent: 67,
      deliveryCompletionPercent: 50,
      totalCodValue: 445,
      collectedCodValue: 200,
      pendingCodValue: 0,
    });
  });

  it('aggregates chart data for status slices, priority backlog, and top cities', () => {
    const store = setupHydratedStore();
    const chartData = selectAdminChartData(store.getState());

    expect(
      chartData.statusSlices.map((slice) => [slice.id, slice.value]),
    ).toEqual([
      ['Unassigned', 1],
      ['Out for Delivery', 2],
      ['Delivered', 0],
      ['Failed', 0],
    ]);

    expect(chartData.priorityBreakdown).toEqual([
      {
        priority: 'Express',
        count: 1,
        codTotal: 200,
        unassignedCount: 0,
        dispatchedCount: 1,
      },
      {
        priority: 'Fragile',
        count: 1,
        codTotal: 95,
        unassignedCount: 1,
        dispatchedCount: 0,
      },
      {
        priority: 'Standard',
        count: 1,
        codTotal: 150,
        unassignedCount: 0,
        dispatchedCount: 1,
      },
    ]);

    expect(chartData.topCities).toEqual([
      { city: 'Springfield', count: 1, codTotal: 200 },
      { city: 'Austin', count: 1, codTotal: 150 },
      { city: 'Chicago', count: 1, codTotal: 95 },
    ]);
  });
});

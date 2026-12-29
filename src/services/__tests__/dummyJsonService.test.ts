import { describe, expect, it } from 'vitest';
import {
  mergeUsersAndCarts,
  type DummyJsonCart,
  type DummyJsonUser,
} from '../dummyJsonService';

const sampleUsers: DummyJsonUser[] = [
  {
    id: 1,
    firstName: 'Emily',
    lastName: 'Johnson',
    phone: '+81 965-431-3024',
    company: { name: 'Dooley, Kozey and Cronin' },
    address: {
      address: '626 Main Street',
      city: 'Phoenix',
      state: 'Mississippi',
      postalCode: '29112',
    },
  },
  {
    id: 2,
    firstName: 'Michael',
    lastName: 'Williams',
    phone: '+49 258-627-6644',
    company: { name: 'Spinka - Dickinson' },
    address: {
      address: '385 Fifth Street',
      city: 'Houston',
      state: 'Alabama',
      postalCode: '38807',
    },
  },
  {
    id: 3,
    firstName: 'Sophia',
    lastName: 'Brown',
    phone: '+81 210-652-2785',
    company: { name: 'Schiller - Zieme' },
    address: {
      address: '1642 Ninth Street',
      city: 'Washington',
      state: 'Alabama',
      postalCode: '32822',
    },
  },
  {
    id: 4,
    firstName: 'James',
    lastName: 'Davis',
    phone: '+44 555-120-9000',
    company: { name: 'Weston Logistics' },
    address: {
      address: '910 Oak Lane',
      city: 'Austin',
      state: 'Texas',
      postalCode: '78701',
    },
  },
];

const sampleCarts: DummyJsonCart[] = [
  {
    id: 1,
    userId: 1,
    total: 100,
    discountedTotal: 89.5,
    products: [
      {
        id: 11,
        title: 'Wireless Keyboard',
        price: 50,
        quantity: 2,
        total: 100,
        discountedTotal: 89.5,
      },
    ],
  },
  {
    id: 2,
    userId: 2,
    total: 200,
    discountedTotal: 180.25,
    products: [
      {
        id: 12,
        title: 'USB-C Hub',
        price: 40,
        quantity: 5,
        total: 200,
        discountedTotal: 180.25,
      },
    ],
  },
  {
    id: 3,
    userId: 3,
    total: 75,
    discountedTotal: 68.0,
    products: [
      {
        id: 13,
        title: 'Laptop Stand',
        price: 75,
        quantity: 1,
        total: 75,
        discountedTotal: 68.0,
      },
    ],
  },
  {
    id: 4,
    userId: 4,
    total: 320,
    discountedTotal: 299.99,
    products: [
      {
        id: 14,
        title: 'Smart Monitor',
        price: 320,
        quantity: 1,
        total: 320,
        discountedTotal: 299.99,
      },
    ],
  },
];

describe('mergeUsersAndCarts', () => {
  it('merges DummyJSON users and carts 1-to-1 with logistics enrichment fields', () => {
    const shipments = mergeUsersAndCarts(
      sampleUsers,
      sampleCarts,
      'driver-uid-1',
    );

    expect(shipments).toHaveLength(4);
    expect(shipments[0]).toMatchObject({
      id: 'TRK-1001',
      trackingId: 'TRK-1001',
      assignedDriverId: 'driver-uid-1',
      routeOrder: 1,
      status: 'Out for Delivery',
      codAmount: 89.5,
      driverNote: '',
      recipient: {
        id: 1,
        fullName: 'Emily Johnson',
        companyName: 'Dooley, Kozey and Cronin',
        address: {
          address: '626 Main Street',
          city: 'Phoenix',
          state: 'Mississippi',
          postalCode: '29112',
        },
      },
    });

    expect(shipments[2]).toMatchObject({
      trackingId: 'TRK-1003',
      assignedDriverId: 'driver-uid-1',
      routeOrder: 3,
      status: 'Delivered',
    });

    expect(shipments[3]).toMatchObject({
      trackingId: 'TRK-1004',
      assignedDriverId: null,
      routeOrder: 0,
      status: 'Unassigned',
      codAmount: 299.99,
    });
  });

  it('falls back to positional user matching when cart.userId is absent from users map', () => {
    const mismatchedCarts: DummyJsonCart[] = [
      { ...sampleCarts[0], userId: 999 },
    ];
    const shipments = mergeUsersAndCarts(
      sampleUsers,
      mismatchedCarts,
      'driver-uid-1',
    );

    expect(shipments[0].recipient.fullName).toBe('Emily Johnson');
  });
});

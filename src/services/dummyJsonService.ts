import type {
  ManifestProduct,
  RecipientAddress,
  Shipment,
  ShipmentPriority,
} from '../types/shipment';

export interface DummyJsonUser {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  company?: {
    name?: string;
  };
  address: {
    address: string;
    city: string;
    state: string;
    postalCode: string;
  };
}

export interface DummyJsonCartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountedTotal: number;
  thumbnail?: string;
}

export interface DummyJsonCart {
  id: number;
  userId: number;
  products: DummyJsonCartProduct[];
  total: number;
  discountedTotal: number;
  totalQuantity?: number;
}

interface UsersResponse {
  users: DummyJsonUser[];
}

interface CartsResponse {
  carts: DummyJsonCart[];
}

const PRIORITIES: readonly ShipmentPriority[] = [
  'Express',
  'Standard',
  'Fragile',
  'Standard',
  'Express',
];

const USERS_ENDPOINT = 'https://dummyjson.com/users?limit=25';
const CARTS_ENDPOINT = 'https://dummyjson.com/carts?limit=20';

function normalizeAddress(raw?: DummyJsonUser['address']): RecipientAddress {
  return {
    address: raw?.address ?? 'Address unavailable',
    city: raw?.city ?? 'Unknown',
    state: raw?.state ?? '',
    postalCode: raw?.postalCode ?? '',
  };
}

function normalizeProducts(
  rawProducts: DummyJsonCartProduct[] = [],
): ManifestProduct[] {
  return rawProducts.map((item) => ({
    id: item.id,
    title: item.title,
    price: Number(item.price.toFixed(2)),
    quantity: item.quantity,
    total: Number(item.total.toFixed(2)),
    discountedTotal: Number(item.discountedTotal.toFixed(2)),
    thumbnail: item.thumbnail,
  }));
}

export function mergeUsersAndCarts(
  users: DummyJsonUser[],
  carts: DummyJsonCart[],
  defaultDriverId: string,
): Shipment[] {
  const usersById = new Map<number, DummyJsonUser>();
  for (const user of users) {
    usersById.set(user.id, user);
  }

  return carts.map((cart, index) => {
    const matchedUser = usersById.get(cart.userId) ?? users[index];
    const trackingId = `TRK-${1001 + index}`;
    const products = normalizeProducts(cart.products);
    const totalQuantity =
      cart.totalQuantity ??
      products.reduce((sum, item) => sum + item.quantity, 0);

    // Seed initial stops for the driver workspace while keeping the pool well-populated.
    const isInitialAssigned = index < 3;
    const status =
      index === 2
        ? 'Delivered'
        : isInitialAssigned
          ? 'Out for Delivery'
          : 'Unassigned';

    return {
      id: trackingId,
      trackingId,
      assignedDriverId: isInitialAssigned ? defaultDriverId : null,
      routeOrder: isInitialAssigned ? index + 1 : 0,
      status,
      priority: PRIORITIES[index % PRIORITIES.length],
      driverNote: '',
      recipient: {
        id: matchedUser?.id ?? cart.userId,
        firstName: matchedUser?.firstName ?? 'Recipient',
        lastName: matchedUser?.lastName ?? `#${cart.userId}`,
        fullName: matchedUser
          ? `${matchedUser.firstName} ${matchedUser.lastName}`.trim()
          : `Recipient #${cart.userId}`,
        phone: matchedUser?.phone ?? 'N/A',
        companyName: matchedUser?.company?.name ?? 'Independent Recipient',
        address: normalizeAddress(matchedUser?.address),
      },
      products,
      codAmount: Number(cart.discountedTotal.toFixed(2)),
      totalQuantity,
    };
  });
}

export async function fetchAndMergeShipments(
  defaultDriverId: string,
  signal?: AbortSignal,
): Promise<Shipment[]> {
  const [usersRes, cartsRes] = await Promise.all([
    fetch(USERS_ENDPOINT, { signal }),
    fetch(CARTS_ENDPOINT, { signal }),
  ]);

  if (!usersRes.ok) {
    throw new Error(`Failed to fetch recipients (${usersRes.status})`);
  }
  if (!cartsRes.ok) {
    throw new Error(`Failed to fetch parcel manifests (${cartsRes.status})`);
  }

  const [usersData, cartsData]: [UsersResponse, CartsResponse] =
    await Promise.all([usersRes.json(), cartsRes.json()]);

  return mergeUsersAndCarts(
    usersData.users ?? [],
    cartsData.carts ?? [],
    defaultDriverId,
  );
}

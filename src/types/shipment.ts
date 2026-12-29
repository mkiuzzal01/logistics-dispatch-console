export type UserRole = 'admin' | 'user';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string | null;
}

export type ShipmentStatus =
  | 'Unassigned'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Failed';

export type ShipmentPriority = 'Standard' | 'Express' | 'Fragile';

export interface RecipientAddress {
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface ShipmentRecipient {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  phone: string;
  companyName: string;
  address: RecipientAddress;
}

export interface ManifestProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
  discountedTotal: number;
  thumbnail?: string;
}

export interface Shipment {
  id: string;
  trackingId: string;
  assignedDriverId: string | null;
  routeOrder: number;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  driverNote: string;
  recipient: ShipmentRecipient;
  products: ManifestProduct[];
  codAmount: number;
  totalQuantity: number;
}

export interface ShipmentFilters {
  search: string;
  status: ShipmentStatus | 'All';
  priority: ShipmentPriority | 'All';
  city: string;
}

export interface DriverKpis {
  assignedCount: number;
  completedCount: number;
  failedCount: number;
  remainingCod: number;
  collectedCod: number;
  progressPercent: number;
}

export interface AdminMisKpis {
  totalShipments: number;
  unassignedCount: number;
  outForDeliveryCount: number;
  deliveredCount: number;
  failedCount: number;
  expressCount: number;
  fragileCount: number;
  dispatchRatePercent: number;
  deliveryCompletionPercent: number;
  totalCodValue: number;
  collectedCodValue: number;
  pendingCodValue: number;
}

export interface PriorityBreakdownPoint {
  priority: ShipmentPriority;
  count: number;
  codTotal: number;
  unassignedCount: number;
  dispatchedCount: number;
}

export interface CityVolumePoint {
  city: string;
  count: number;
  codTotal: number;
}

export interface AdminChartData {
  statusSlices: Array<{
    id: ShipmentStatus;
    label: ShipmentStatus;
    value: number;
    color: string;
  }>;
  priorityBreakdown: PriorityBreakdownPoint[];
  topCities: CityVolumePoint[];
}

import type { ShipmentPriority, ShipmentStatus } from '../types/shipment';

export const STATUS_STYLE_MAP: Record<
  ShipmentStatus,
  { bg: string; color: string; border: string }
> = {
  Unassigned: {
    bg: '#F1F5F9',
    color: '#475569',
    border: '#CBD5E1',
  },
  'Out for Delivery': {
    bg: '#E0F2FE',
    color: '#0369A1',
    border: '#BAE6FD',
  },
  Delivered: {
    bg: '#DCFCE7',
    color: '#15803D',
    border: '#BBF7D0',
  },
  Failed: {
    bg: '#FEE2E2',
    color: '#B91C1C',
    border: '#FECACA',
  },
};

export const PRIORITY_STYLE_MAP: Record<
  ShipmentPriority,
  { bg: string; color: string; border: string }
> = {
  Standard: {
    bg: '#F8FAFC',
    color: '#334155',
    border: '#CBD5E1',
  },
  Express: {
    bg: '#FEF3C7',
    color: '#B45309',
    border: '#FDE68A',
  },
  Fragile: {
    bg: '#FCE7F3',
    color: '#BE185D',
    border: '#FBCFE8',
  },
};

export function getStatusStyle(status: ShipmentStatus) {
  return STATUS_STYLE_MAP[status];
}

export function getPriorityStyle(priority: ShipmentPriority) {
  return PRIORITY_STYLE_MAP[priority];
}

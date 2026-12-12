import { ID } from './common.model';

export const SPACE_STATUS_VALUES = ['pending_approval', 'active', 'inactive', 'rejected'] as const;
export type SpaceStatus = (typeof SPACE_STATUS_VALUES)[number];
export const SPACE_STATUS_LABELS: Record<SpaceStatus, string> = {
  pending_approval: 'Pending approval',
  active: 'Active',
  inactive: 'Inactive',
  rejected: 'Rejected',
};

export const BED_STATUS_VALUES = [
  'pending_approval',
  'available',
  'occupied',
  'maintenance',
  'inactive',
  'rejected',
] as const;
export type BedStatus = (typeof BED_STATUS_VALUES)[number];
export const BED_STATUS_LABELS: Record<BedStatus, string> = {
  pending_approval: 'Pending approval',
  available: 'Available',
  occupied: 'Occupied',
  maintenance: 'Maintenance',
  inactive: 'Inactive',
  rejected: 'Rejected',
};

export const ROOM_TYPE_VALUES = ['single', 'double', 'triple', 'dorm'] as const;
export type RoomType = (typeof ROOM_TYPE_VALUES)[number];

export interface Floor {
  id: ID;
  propertyId: ID;
  label: string;
  level: number;
  status: SpaceStatus;
}

export interface Room {
  id: ID;
  propertyId: ID;
  floorId: ID;
  name: string;
  type: RoomType;
  capacity: number;
  amenities: string[];
  defaultPackageId?: ID;
  status: SpaceStatus;
}

export interface Bed {
  id: ID;
  propertyId: ID;
  roomId: ID;
  label: string;
  packageId?: ID;
  status: BedStatus;
}

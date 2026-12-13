import { BedStatus, Floor, Room, RoomType } from '@core/models';

export interface OccupancyBed {
  id: string;
  label: string;
  status: BedStatus;
  packageId?: string;
  packageName?: string;
  tenantId?: string;
  tenantName?: string;
  allocationId?: string;
  history: BedHistory[];
}

export interface BedHistory {
  id: string;
  tenantName: string;
  startDate: string;
  endDate?: string;
  status: 'active' | 'ended' | 'transferred';
}

export interface OccupancyRoom {
  id: string;
  name: string;
  type: RoomType;
  amenities: string[];
  status: Room['status'];
  beds: OccupancyBed[];
}

export interface OccupancyFloor {
  id: string;
  label: string;
  level: number;
  status: Floor['status'];
  rooms: OccupancyRoom[];
}

export interface OccupancyStats {
  total: number;
  occupied: number;
  available: number;
  maintenance: number;
  pendingApproval: number;
  inactive: number;
  occupancyPercent: number;
}

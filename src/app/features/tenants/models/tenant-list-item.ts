import { Allocation, Tenant } from '@core/models';

export interface TenantListItem extends Tenant {
  propertyName: string;
  floorLabel?: string;
  roomName?: string;
  bedLabel?: string;
  duesBadge: 'none' | 'due' | 'overdue';
  duesAmount: number;
  allocation?: Allocation;
}

export interface TenantDetailView {
  tenant: TenantListItem;
  allocations: Allocation[];
  bills: {
    id: string;
    period: string;
    total: number;
    paid: number;
    status: string;
  }[];
  complaints: {
    id: string;
    title: string;
    status: string;
    priority: string;
  }[];
}

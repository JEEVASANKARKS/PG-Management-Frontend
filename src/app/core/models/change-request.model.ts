import { ID, ISODate } from './common.model';

export const CHANGE_REQUEST_TYPE_VALUES = ['add_floor', 'add_room', 'add_bed'] as const;
export type ChangeRequestType = (typeof CHANGE_REQUEST_TYPE_VALUES)[number];
export const CHANGE_REQUEST_STATUS_VALUES = ['pending', 'approved', 'rejected', 'withdrawn'] as const;
export type ChangeRequestStatus = (typeof CHANGE_REQUEST_STATUS_VALUES)[number];
export const CHANGE_REQUEST_STATUS_LABELS: Record<ChangeRequestStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
};

export type ChangeRequestPayload = Record<string, string | number | string[] | undefined>;

export interface ChangeRequest {
  id: ID;
  propertyId: ID;
  type: ChangeRequestType;
  payload: ChangeRequestPayload;
  status: ChangeRequestStatus;
  requestedBy: ID;
  reviewedBy?: ID;
  reviewNote?: string;
  createdAt: ISODate;
  decidedAt?: ISODate;
  createdEntityIds: ID[];
}

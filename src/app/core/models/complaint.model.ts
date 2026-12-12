import { ID, ISODate } from './common.model';

export const COMPLAINT_CATEGORY_VALUES = [
  'plumbing',
  'electrical',
  'wifi',
  'food',
  'carpentry',
  'housekeeping',
  'other',
] as const;
export type ComplaintCategory = (typeof COMPLAINT_CATEGORY_VALUES)[number];
export const COMPLAINT_PRIORITY_VALUES = ['low', 'medium', 'high', 'urgent'] as const;
export type ComplaintPriority = (typeof COMPLAINT_PRIORITY_VALUES)[number];
export const COMPLAINT_STATUS_VALUES = ['open', 'in_progress', 'resolved', 'closed'] as const;
export type ComplaintStatus = (typeof COMPLAINT_STATUS_VALUES)[number];
export const COMPLAINT_STATUS_LABELS: Record<ComplaintStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

export interface ComplaintTimelineEntry {
  at: ISODate;
  actorId: ID;
  kind: 'created' | 'status' | 'comment' | 'assigned';
  text: string;
}

export interface Complaint {
  id: ID;
  propertyId: ID;
  tenantId: ID;
  roomId?: ID;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  title: string;
  description: string;
  attachmentName?: string;
  assignee?: { userId?: ID; name: string };
  timeline: ComplaintTimelineEntry[];
}

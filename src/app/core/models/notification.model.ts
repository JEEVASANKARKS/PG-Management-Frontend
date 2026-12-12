import { ID, ISODate } from './common.model';

export interface NotificationEntityRef {
  kind: string;
  id: ID;
}

export interface Notification {
  id: ID;
  recipientUserId: ID;
  type: string;
  title: string;
  body: string;
  entityRef: NotificationEntityRef;
  createdAt: ISODate;
  readAt?: ISODate;
}

export interface AuditEvent {
  id: ID;
  actorId: ID;
  action: string;
  entityRef: NotificationEntityRef;
  summary: string;
  at: ISODate;
}

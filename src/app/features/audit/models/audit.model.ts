import { AuditEvent } from '@core/models';

export interface AuditListItem extends AuditEvent {
  actorName: string;
  actorRole: string;
  entityKind: string;
  entityId: string;
  relativeAt: string;
  tone: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
}

export interface AuditActorOption {
  id: string;
  name: string;
}

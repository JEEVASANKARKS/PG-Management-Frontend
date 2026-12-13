import { Announcement } from '@core/models';

export interface AnnouncementListItem extends Announcement {
  propertyNames: string[];
  authorName: string;
  isExpired: boolean;
}

export interface AnnouncementFormValue {
  title: string;
  body: string;
  propertyIds: string[];
  pinned: boolean;
  expiresAt?: string;
}

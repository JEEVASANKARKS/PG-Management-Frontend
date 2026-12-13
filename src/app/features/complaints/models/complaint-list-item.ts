import { Complaint } from '@core/models';

export interface ComplaintListItem extends Complaint {
  tenantName?: string;
  propertyName?: string;
  reopenedCount: number;
}

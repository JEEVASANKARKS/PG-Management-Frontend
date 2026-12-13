import { Property } from '@core/models';

export interface PropertyListItem extends Property {
  city: string;
  floors: number;
  rooms: number;
  beds: number;
  occupancyPercent: number;
  managerNames: string[];
}

export interface PropertyFormValue {
  name: string;
  code: string;
  type: Property['type'];
  status: Property['status'];
  line1: string;
  city: string;
  state: string;
  pincode: string;
  gstEnabled: boolean;
  gstRatePercent: number;
  gstMode: Property['billing']['gstMode'];
}

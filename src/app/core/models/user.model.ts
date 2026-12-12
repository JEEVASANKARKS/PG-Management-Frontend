import { ID, ISODate, Role } from './common.model';

export interface User {
  id: ID;
  role: Role;
  name: string;
  email: string;
  phone?: string;
  assignedPropertyIds?: ID[];
  tenantId?: ID;
}

export interface Session {
  userId: ID;
  issuedAt: ISODate;
}

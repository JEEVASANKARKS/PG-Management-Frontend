import { FeatureCatalog, ID, Money } from './common.model';

export interface WorkspaceBillingSettings {
  dueDay: number;
}

export interface Workspace {
  id: ID;
  name: string;
  currency: string;
  featureCatalog: FeatureCatalog;
  billing: WorkspaceBillingSettings;
}

export type WorkspaceBalance = Money;

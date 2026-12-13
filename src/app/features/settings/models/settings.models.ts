import { FeatureCatalog, Workspace } from '@core/models';

export interface WorkspaceSettingsValue {
  name: string;
  currency: string;
  dueDay: number;
  gstEnabled: boolean;
  gstRatePercent: number;
  gstMode: 'included' | 'additional';
  featureCatalog: FeatureCatalog;
}

export interface ProfileValue {
  name: string;
  phone: string;
  theme: 'light' | 'dark' | 'system';
}

export function workspaceToSettings(workspace: Workspace): WorkspaceSettingsValue {
  return {
    name: workspace.name,
    currency: workspace.currency,
    dueDay: workspace.billing.dueDay,
    gstEnabled: false,
    gstRatePercent: 0,
    gstMode: 'additional',
    featureCatalog: { ...workspace.featureCatalog },
  };
}

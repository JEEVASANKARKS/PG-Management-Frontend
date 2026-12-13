import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { FeatureAccessService } from '@core/features';
import { provideMockApi } from '@mocks/http';
import { SettingsStore } from './settings.store';

describe('SettingsStore', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
  });

  it('turning a workspace switch off hides it from FeatureAccessService', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const store = TestBed.inject(SettingsStore);
    await store.load();
    const workspace = store.workspace();
    expect(workspace).not.toBeNull();
    if (!workspace) return;
    await store.save({ ...workspace, featureCatalog: { ...workspace.featureCatalog, mess: false } });
    const access = TestBed.inject(FeatureAccessService);
    expect(access.isEnabled('mess', 'prop_sunrise')).toBe(false);
  });
});

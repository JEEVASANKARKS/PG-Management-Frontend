import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { MOCK_STORAGE, MockDb, StorageLike } from '@mocks/db';
import { seedIfEmpty } from '@mocks/seed';
import { authInterceptor } from '@core/auth';
import { MockRouteRegistry } from './route-registry';
import { registerCoreHandlers } from './core-handlers';
import { mockApiInterceptor } from './mock-api.interceptor';

export function provideMockApi(): EnvironmentProviders {
  const providers = makeEnvironmentProviders([
    {
      provide: MockDb,
      useFactory: (storage: StorageLike) => {
        const db = new MockDb(storage);
        seedIfEmpty(db);
        return db;
      },
      deps: [MOCK_STORAGE],
    },
    {
      provide: MockRouteRegistry,
      useFactory: () => {
        const registry = new MockRouteRegistry();
        registerCoreHandlers(registry);
        return registry;
      },
    },
    provideHttpClient(withInterceptors([authInterceptor, mockApiInterceptor])),
  ]);
  return providers;
}

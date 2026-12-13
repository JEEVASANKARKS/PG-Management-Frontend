import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { MOCK_STORAGE, MockDb, StorageLike } from '@mocks/db';
import { seedIfEmpty } from '@mocks/seed';
import { authInterceptor } from '@core/auth';
import { errorInterceptor } from '@core/errors';
import { MockRouteRegistry } from './route-registry';
import { registerCoreHandlers } from './core-handlers';
import {
  registerAnnouncementsHandlers,
  registerAuditHandlers,
  registerExpensesHandlers,
  registerMessHandlers,
  registerReportHandlers,
  registerVisitorsHandlers,
} from '../handlers';
import { mockApiInterceptor } from './mock-api.interceptor';

export function provideMockApi(mapErrors = false): EnvironmentProviders {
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
        registerAnnouncementsHandlers(registry);
        registerAuditHandlers(registry);
        registerExpensesHandlers(registry);
        registerMessHandlers(registry);
        registerReportHandlers(registry);
        registerVisitorsHandlers(registry);
        return registry;
      },
    },
    provideHttpClient(withInterceptors(mapErrors ? [authInterceptor, errorInterceptor, mockApiInterceptor] : [authInterceptor, mockApiInterceptor])),
  ]);
  return providers;
}

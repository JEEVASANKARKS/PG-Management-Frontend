import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { MockDb } from '@mocks/db';
import { MockRouteRegistry } from './route-registry';
import { registerCoreHandlers } from './core-handlers';
import { mockApiInterceptor } from './mock-api.interceptor';

export function provideMockApi(): EnvironmentProviders {
  const providers = makeEnvironmentProviders([
    MockDb,
    {
      provide: MockRouteRegistry,
      useFactory: () => {
        const registry = new MockRouteRegistry();
        registerCoreHandlers(registry);
        return registry;
      },
    },
    provideHttpClient(withInterceptors([mockApiInterceptor])),
  ]);
  return providers;
}

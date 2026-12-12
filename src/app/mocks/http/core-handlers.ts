import { HttpRequest } from '@angular/common/http';

import { failure, success } from '@core/http';
import { MockRouteRegistry, MockHandlerContext } from './route-registry';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function requiredUser(context: MockHandlerContext) {
  return context.currentUser ?? null;
}

function loginUserId(request: HttpRequest<unknown>): string | undefined {
  if (!isRecord(request.body) || typeof request.body['userId'] !== 'string') return undefined;
  return request.body['userId'];
}

export function registerCoreHandlers(registry: MockRouteRegistry): void {
  registry.register('POST', '/api/v1/auth/login', (context) => {
    const userId = loginUserId(context.request);
    const user = context.db.get('users').find((candidate) => candidate.id === userId);
    if (!user) {
      return {
        body: failure({ code: 'UNAUTHENTICATED', message: 'Invalid demo credentials.' }),
        status: 401,
      };
    }
    return { body: success({ token: `mock.${user.id}`, user }), status: 200 };
  });

  registry.register('GET', '/api/v1/auth/me', (context) => {
    const user = requiredUser(context);
    return user
      ? { body: success(user), status: 200 }
      : { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
  });

  registry.register('GET', '/api/v1/settings', (context) => {
    const user = requiredUser(context);
    if (!user) {
      return {
        body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }),
        status: 401,
      };
    }
    return { body: success(context.db.get('workspaces')[0] ?? null), status: 200 };
  });
}

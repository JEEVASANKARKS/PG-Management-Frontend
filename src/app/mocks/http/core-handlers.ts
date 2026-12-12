import { HttpRequest } from '@angular/common/http';

import { failure, success } from '@core/http';
import { MockRouteRegistry, MockHandlerContext } from './route-registry';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function requiredUser(context: MockHandlerContext) {
  return context.currentUser ?? null;
}

function loginCredentials(request: HttpRequest<unknown>): { userId?: string; email?: string; password?: string } {
  if (!isRecord(request.body)) return {};
  return {
    userId: typeof request.body['userId'] === 'string' ? request.body['userId'] : undefined,
    email: typeof request.body['email'] === 'string' ? request.body['email'] : undefined,
    password: typeof request.body['password'] === 'string' ? request.body['password'] : undefined,
  };
}

export function registerCoreHandlers(registry: MockRouteRegistry): void {
  registry.register('POST', '/api/v1/auth/login', (context) => {
    const credentials = loginCredentials(context.request);
    const user = context.db.get('users').find((candidate) => candidate.id === credentials.userId || candidate.email === credentials.email);
    if (!user || (credentials.password !== undefined && credentials.password !== 'demo1234')) {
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

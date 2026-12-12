import { Injectable } from '@angular/core';
import { HttpRequest } from '@angular/common/http';

import { ApiErrorResponse, ApiResponse, ListQuery } from '@core/http';
import { User } from '@core/models';
import { MockDb } from '@mocks/db';

export type MockMethod = 'DELETE' | 'GET' | 'PATCH' | 'POST' | 'PUT';
export type MockBody = ApiErrorResponse | ApiResponse<unknown>;

export interface MockResult {
  status: number;
  body: MockBody;
}

export interface MockHandlerContext {
  request: HttpRequest<unknown>;
  params: Record<string, string>;
  query: ListQuery;
  currentUser?: User;
  db: MockDb;
}

export type MockHandler = (context: MockHandlerContext) => MockResult | Promise<MockResult>;

interface RegisteredRoute {
  method: MockMethod;
  pattern: string;
  segments: string[];
  handler: MockHandler;
}

export interface RouteMatch {
  handler: MockHandler;
  params: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class MockRouteRegistry {
  private readonly routes: RegisteredRoute[] = [];

  register(method: MockMethod, pattern: string, handler: MockHandler): void {
    this.routes.push({ handler, method, pattern, segments: pattern.split('/').filter(Boolean) });
  }

  match(method: string, path: string): RouteMatch | undefined {
    const pathSegments = path.split('/').filter(Boolean);
    const candidates = this.routes
      .filter((route) => route.method === method && route.segments.length === pathSegments.length)
      .sort((left, right) => {
        const leftStatic = left.segments.filter((segment) => !segment.startsWith(':')).length;
        const rightStatic = right.segments.filter((segment) => !segment.startsWith(':')).length;
        return rightStatic - leftStatic;
      });
    for (const route of candidates) {
      const params: Record<string, string> = {};
      let matches = true;
      for (const [index, segment] of route.segments.entries()) {
        const value = pathSegments[index];
        if (segment.startsWith(':')) {
          params[segment.slice(1)] = decodeURIComponent(value);
        } else if (segment !== value) {
          matches = false;
          break;
        }
      }
      if (matches) return { handler: route.handler, params };
    }
    return undefined;
  }

  get registeredPatterns(): readonly string[] {
    return this.routes.map((route) => route.pattern);
  }
}

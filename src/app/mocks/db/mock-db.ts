import { Inject, Injectable, InjectionToken } from '@angular/core';

import {
  Allocation,
  Announcement,
  AuditEvent,
  Bed,
  Bill,
  ChangeRequest,
  Complaint,
  ElectricityEntry,
  Expense,
  Floor,
  GatePass,
  Notification,
  MenuDay,
  Package,
  Payment,
  Property,
  Room,
  Tenant,
  User,
  Visitor,
  Workspace,
} from '@core/models';
import { seedIfEmpty } from '../seed';

export const MOCK_DB_KEY = 'pgm.v2.db';
export const MOCK_DB_SCHEMA_VERSION = 2;

export interface DbCollections {
  allocations: Allocation[];
  announcements: Announcement[];
  auditEvents: AuditEvent[];
  beds: Bed[];
  bills: Bill[];
  changeRequests: ChangeRequest[];
  complaints: Complaint[];
  electricityEntries: ElectricityEntry[];
  expenses: Expense[];
  floors: Floor[];
  gatePasses: GatePass[];
  notifications: Notification[];
  menus: MenuDay[];
  packages: Package[];
  payments: Payment[];
  properties: Property[];
  rooms: Room[];
  tenants: Tenant[];
  users: User[];
  visitors: Visitor[];
  workspaces: Workspace[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const MOCK_STORAGE = new InjectionToken<StorageLike>('MOCK_STORAGE', {
  providedIn: 'root',
  factory: defaultStorage,
});

export type DbMutator = (collections: DbCollections) => void;

function createEmptyCollections(): DbCollections {
  return {
    allocations: [],
    announcements: [],
    auditEvents: [],
    beds: [],
    bills: [],
    changeRequests: [],
    complaints: [],
    electricityEntries: [],
    expenses: [],
    floors: [],
    gatePasses: [],
    notifications: [],
    menus: [],
    packages: [],
    payments: [],
    properties: [],
    rooms: [],
    tenants: [],
    users: [],
    visitors: [],
    workspaces: [],
  };
}

function defaultStorage(): StorageLike {
  return 'localStorage' in globalThis ? globalThis.localStorage : new MemoryStorage();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

@Injectable({ providedIn: 'root' })
export class MockDb {
  private collections = createEmptyCollections();

  // The explicit token keeps the class easy to instantiate with a test storage.
  // eslint-disable-next-line @angular-eslint/prefer-inject
  constructor(@Inject(MOCK_STORAGE) private readonly storage: StorageLike) {
    this.load();
  }

  get<K extends keyof DbCollections>(collection: K): DbCollections[K] {
    return this.collections[collection];
  }

  insert<K extends keyof DbCollections>(collection: K, item: DbCollections[K][number]): void {
    const items = this.collections[collection] as (DbCollections[K][number])[];
    items.push(item);
    this.persist();
  }

  replace<K extends keyof DbCollections>(collection: K, items: DbCollections[K]): void {
    this.collections[collection] = items;
    this.persist();
  }

  batchApply(mutator: DbMutator): void {
    mutator(this.collections);
    this.persist();
  }

  resetDb(): void {
    this.collections = createEmptyCollections();
    this.persist();
  }

  seedIfEmpty(): void {
    seedIfEmpty(this);
  }

  resetAndReseed(): void {
    this.resetDb();
    this.seedIfEmpty();
  }

  private load(): void {
    const raw = this.storage.getItem(MOCK_DB_KEY);
    if (!raw) return;

    try {
      const parsed: unknown = JSON.parse(raw);
      if (isRecord(parsed) && parsed['version'] === MOCK_DB_SCHEMA_VERSION && isRecord(parsed['data'])) {
        this.collections = parsed['data'] as unknown as DbCollections;
        return;
      }
    } catch {
      // Invalid demo data is reset below.
    }
    this.resetDb();
  }

  private persist(): void {
    this.storage.setItem(
      MOCK_DB_KEY,
      JSON.stringify({ data: this.collections, version: MOCK_DB_SCHEMA_VERSION }),
    );
  }
}

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }
}

import { computed, Injectable, inject, signal } from '@angular/core';

import { AuthService } from '@core/auth';
import { Property } from '@core/models';
import { MockDb } from '@mocks/db';
import { PermissionService } from '@core/permissions';
import { StorageService } from './storage.service';

export type PropertyContext = 'all' | string;

@Injectable({ providedIn: 'root' })
export class PropertyContextService {
  private readonly auth = inject(AuthService);
  private readonly permissions = inject(PermissionService);
  private readonly db = inject(MockDb);
  private readonly storage = inject(StorageService);
  private readonly context = signal<PropertyContext>(this.initialContext());

  readonly accessibleProperties = computed(() => this.propertiesForUser());
  readonly activeContext = computed<PropertyContext>(() => this.auth.user()?.role === 'tenant' ? this.propertiesForUser()[0]?.id ?? 'all' : this.context());

  setContext(context: PropertyContext): boolean {
    if (this.auth.user()?.role === 'tenant') return false;
    if (context !== 'all' && !this.propertiesForUser().some((property) => property.id === context)) return false;
    this.context.set(context);
    this.storage.set('context', context);
    return true;
  }

  ownsProperty(propertyId: string): boolean {
    return this.accessibleProperties().some((property) => property.id === propertyId);
  }

  scopePropertyIds(): readonly string[] | 'all' {
    const context = this.activeContext();
    if (context !== 'all') return [context];
    const scope = this.permissions.accessibleProperties();
    return scope === 'all' ? 'all' : scope === 'own' ? this.accessibleProperties().map((property) => property.id) : scope;
  }

  private propertiesForUser(): readonly Property[] {
    const user = this.auth.user();
    const properties = this.db.get('properties');
    if (!user || user.role === 'admin') return user ? properties : [];
    if (user.role === 'manager') return properties.filter((property) => user.assignedPropertyIds?.includes(property.id));
    const tenant = user.tenantId ? this.db.get('tenants').find((candidate) => candidate.id === user.tenantId) : undefined;
    return tenant ? properties.filter((property) => property.id === tenant.propertyId) : [];
  }

  private initialContext(): PropertyContext {
    const user = this.auth.user();
    if (!user) return 'all';
    if (user.role === 'tenant') return this.propertiesForUser()[0]?.id ?? 'all';
    const stored = this.storage.get<PropertyContext>('context', 'all');
    return stored === 'all' || this.propertiesForUser().some((property) => property.id === stored) ? stored : 'all';
  }

  private tenantPropertyId(tenantId: string): PropertyContext {
    return this.db.get('tenants').find((tenant) => tenant.id === tenantId)?.propertyId ?? 'all';
  }
}

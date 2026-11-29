import { Injectable, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import {
  AdminSnapshot,
  ManagerOption,
  NewPropertyInput,
  PropertyApiResponse,
  PropertyApiStatus,
  PropertyDashboardSummary,
  PropertyUtility
} from '../models/admin.models';
import { MOCK_ADMIN_SNAPSHOT } from '../models/mock-data';

const MOCK_UTILITIES: PropertyUtility[] = [
  { id: 1, utilityId: 1, name: 'Electricity', description: 'Common and room-level power', status: 'ACTIVE' },
  { id: 2, utilityId: 2, name: 'Water', description: 'Water supply and usage', status: 'ACTIVE' },
  { id: 3, utilityId: 3, name: 'Wi-Fi', description: 'Shared high-speed internet', status: 'ACTIVE' }
];

const MOCK_MANAGERS: ManagerOption[] = [
  { id: 1, name: 'Aarav Mehta', contactNumber: '+91 98765 00001', role: 'Manager' },
  { id: 2, name: 'Diya Shah', contactNumber: '+91 98765 00002', role: 'Manager' }
];

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly propertiesState = signal<PropertyApiResponse[]>(
    MOCK_ADMIN_SNAPSHOT.properties.map((property, index) => ({
      id: property.id,
      propertyName: property.name,
      addressLine1: property.addressLine1 ?? property.address,
      addressLine2: property.addressLine2 ?? '',
      city: property.city,
      state: property.state ?? 'Karnataka',
      pincode: property.pincode ?? '560000',
      managerId: index < MOCK_MANAGERS.length ? index + 1 : null,
      managerName: property.manager,
      totalFloors: property.floors,
      totalRooms: property.rooms,
      totalCapacity: property.totalCapacity ?? property.rooms * 2,
      status: this.toApiStatus(property.status),
      createdAt: property.createdAt,
      foodPackageId: property.foodPackageId ?? (index === 0 ? 'food-own-5' : index === 1 ? 'food-external-1' : null),
      utilities: MOCK_UTILITIES.map((utility) => ({ ...utility }))
    }))
  );

  getProperties(status?: PropertyApiStatus): Observable<PropertyApiResponse[]> {
    const properties = status
      ? this.propertiesState().filter((property) => property.status === status)
      : this.propertiesState();
    return of(properties.map((property) => this.cloneProperty(property)));
  }

  getProperty(id: string): Observable<PropertyApiResponse> {
    const property = this.findProperty(id);
    return property ? of(this.cloneProperty(property)) : this.notFound('property', id);
  }

  getPropertyDashboard(): Observable<PropertyDashboardSummary> {
    const properties = this.propertiesState();
    return of({
      totalRegisteredBranches: properties.length,
      totalFloors: properties.reduce((total, property) => total + property.totalFloors, 0),
      totalRooms: properties.reduce((total, property) => total + property.totalRooms, 0),
      totalBedCapacity: properties.reduce((total, property) => total + property.totalCapacity, 0)
    });
  }

  getManagers(): Observable<ManagerOption[]> {
    return of(MOCK_MANAGERS.map((manager) => ({ ...manager })));
  }

  createProperty(input: NewPropertyInput): Observable<PropertyApiResponse> {
    const nextId = Math.max(0, ...this.propertiesState().map((property) => {
      const suffix = /(\d+)$/.exec(String(property.id));
      return suffix ? Number(suffix[1]) : 0;
    })) + 1;
    const id = `property-${nextId}`;
    const property = this.fromInput(id, input);
    this.propertiesState.update((properties) => [...properties, property]);
    return of(this.cloneProperty(property));
  }

  updateProperty(id: string, input: NewPropertyInput): Observable<PropertyApiResponse> {
    const current = this.findProperty(id);
    if (!current) return this.notFound('property', id);
    const updated = this.fromInput(current.id, input, current.createdAt);
    this.propertiesState.update((properties) => properties.map((property) => property.id === current.id ? updated : property));
    return of(this.cloneProperty(updated));
  }

  assignPropertyManager(id: string, managerId: number | null): Observable<void> {
    const current = this.findProperty(id);
    if (!current) return this.notFound('property', id);
    const manager = managerId === null ? undefined : MOCK_MANAGERS.find((option) => option.id === managerId);
    if (managerId !== null && !manager) return throwError(() => new Error(`Manager ${managerId} was not found.`));
    this.propertiesState.update((properties) => properties.map((property) => property.id === current.id
      ? { ...property, managerId: manager?.id ?? null, managerName: manager?.name ?? null, managerContactNumber: manager?.contactNumber }
      : property));
    return of(undefined);
  }

  updatePropertyStatus(id: string, status: PropertyApiStatus): Observable<void> {
    const current = this.findProperty(id);
    if (!current) return this.notFound('property', id);
    this.propertiesState.update((properties) => properties.map((property) => property.id === current.id ? { ...property, status } : property));
    return of(undefined);
  }

  assignFoodPackage(id: string, foodPackageId: string | null): Observable<void> {
    const current = this.findProperty(id);
    if (!current) return this.notFound('property', id);
    this.propertiesState.update((properties) => properties.map((property) => property.id === current.id ? { ...property, foodPackageId } : property));
    return of(undefined);
  }

  updatePropertyInventory(id: string, roomDelta: number, bedDelta: number): Observable<void> {
    const current = this.findProperty(id);
    if (!current) return this.notFound('property', id);
    this.propertiesState.update((properties) => properties.map((property) => property.id === current.id
      ? {
          ...property,
          totalRooms: Math.max(0, property.totalRooms + roomDelta),
          totalCapacity: Math.max(0, property.totalCapacity + bedDelta)
        }
      : property));
    return of(undefined);
  }

  updatePropertyFloors(id: string, totalFloors: number): Observable<void> {
    const current = this.findProperty(id);
    if (!current) return this.notFound('property', id);
    if (!Number.isInteger(totalFloors) || totalFloors < current.totalFloors) {
      return throwError(() => new Error('The approved floor count cannot be lower than the current property floor count.'));
    }
    this.propertiesState.update((properties) => properties.map((property) => property.id === current.id ? { ...property, totalFloors } : property));
    return of(undefined);
  }

  deleteProperty(id: string): Observable<void> {
    const current = this.findProperty(id);
    if (!current) return this.notFound('property', id);
    this.propertiesState.update((properties) => properties.filter((property) => property.id !== current.id));
    return of(undefined);
  }

  getSnapshot(): Observable<AdminSnapshot> {
    return of(MOCK_ADMIN_SNAPSHOT);
  }

  private findProperty(id: string): PropertyApiResponse | undefined {
    return this.propertiesState().find((property) => String(property.id) === id);
  }

  private fromInput(id: PropertyApiResponse['id'], input: NewPropertyInput, createdAt = new Date().toISOString().slice(0, 10)): PropertyApiResponse {
    const manager = MOCK_MANAGERS.find((option) => option.id === input.managerId);
    const utilities = input.utilityIds
      .map((utilityId) => MOCK_UTILITIES.find((utility) => utility.utilityId === utilityId))
      .filter((utility): utility is PropertyUtility => utility !== undefined)
      .map((utility) => ({ ...utility }));
    return {
      id,
      propertyName: input.propertyName.trim(),
      addressLine1: input.addressLine1.trim(),
      addressLine2: input.addressLine2.trim(),
      city: input.city.trim(),
      state: input.state.trim(),
      pincode: input.pincode.trim(),
      managerId: manager?.id ?? null,
      managerName: manager?.name ?? null,
      managerContactNumber: manager?.contactNumber,
      totalFloors: input.totalFloors,
      totalRooms: input.totalRooms,
      totalCapacity: input.totalCapacity,
      status: input.status,
      createdAt,
      foodPackageId: input.foodPackageId ?? null,
      utilities
    };
  }

  private toApiStatus(status: string): PropertyApiStatus {
    if (status === 'Active') return 'ACTIVE';
    if (status === 'Inactive') return 'INACTIVE';
    if (status === 'Paused') return 'PAUSED';
    return 'IN_PROGRESS';
  }

  private cloneProperty(property: PropertyApiResponse): PropertyApiResponse {
    return { ...property, utilities: property.utilities?.map((utility) => ({ ...utility })) };
  }

  private notFound<T>(entity: string, id: string): Observable<T> {
    return throwError(() => new Error(`The requested ${entity} (${id}) was not found.`));
  }
}

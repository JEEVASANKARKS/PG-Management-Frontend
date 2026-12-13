import { Injectable, computed, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { SpacesApi } from '../api/spaces.api';
import { OccupancyBed, OccupancyFloor, OccupancyStats } from '../models/spaces.models';

@Injectable({ providedIn: 'root' })
export class SpacesStore {
  private readonly api = inject(SpacesApi);
  private readonly state = signal<{
    propertyId: string;
    floors: OccupancyFloor[];
    stats: OccupancyStats;
    loading: boolean;
    error: string | null;
    filters: Record<string, string>;
  }>({
    propertyId: '',
    floors: [],
    stats: { total: 0, occupied: 0, available: 0, maintenance: 0, pendingApproval: 0, inactive: 0, occupancyPercent: 0 },
    loading: false,
    error: null,
    filters: {},
  });
  readonly propertyId = computed(() => this.state().propertyId);
  readonly floors = computed(() => this.state().floors);
  readonly stats = computed(() => this.state().stats);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly filters = computed(() => this.state().filters);
  readonly selectedBed = signal<OccupancyBed | null>(null);
  readonly action = signal<'floor' | 'room' | 'bed'>('floor');

  async load(propertyId: string, filters?: Record<string, string>): Promise<void> {
    const resolvedFilters = filters ?? untracked(() => this.state().filters);
    this.state.update((state) => ({ ...state, propertyId, filters: resolvedFilters, loading: true, error: null }));
    try {
      const response = await firstValueFrom(this.api.list(propertyId, resolvedFilters));
      this.state.update((state) => ({ ...state, floors: response.floors, stats: response.stats, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load occupancy.' }));
    }
  }

  setFilter(key: string, value: string): void {
    const filters = { ...this.state().filters, [key]: value };
    if (!value) delete filters[key];
    void this.load(this.propertyId(), filters);
  }

  clearFilters(): void { void this.load(this.propertyId(), {}); }
  selectBed(bed: OccupancyBed): void { this.selectedBed.set(bed); }
  clearSelection(): void { this.selectedBed.set(null); }
  setAction(action: 'floor' | 'room' | 'bed'): void { this.action.set(action); }

  async addFloor(label: string, level: number): Promise<void> {
    await firstValueFrom(this.api.addFloor(this.propertyId(), label, level));
    await this.load(this.propertyId());
  }

  async addRoom(floorId: string, value: { name: string; type: 'single' | 'double' | 'triple' | 'dorm'; capacity: number; amenities: string[]; bedLabels: string[]; packageId?: string }): Promise<void> {
    await firstValueFrom(this.api.addRoom(this.propertyId(), floorId, value));
    await this.load(this.propertyId());
  }

  async addBed(roomId: string, label: string, packageId?: string): Promise<void> {
    await firstValueFrom(this.api.addBed(this.propertyId(), roomId, label, packageId));
    await this.load(this.propertyId());
  }

  async updateRoom(roomId: string, value: { name: string; type: 'single' | 'double' | 'triple' | 'dorm'; capacity: number; amenities: string[] }): Promise<void> {
    await firstValueFrom(this.api.updateRoom(this.propertyId(), roomId, value));
    await this.load(this.propertyId());
  }

  async updateBed(bedId: string, value: { label: string; packageId?: string; status: 'available' | 'maintenance' | 'inactive' }): Promise<void> {
    await firstValueFrom(this.api.updateBed(this.propertyId(), bedId, value));
    await this.load(this.propertyId());
  }

  async toggleMaintenance(bedId: string, maintenance: boolean): Promise<void> {
    await firstValueFrom(this.api.setBedMaintenance(this.propertyId(), bedId, maintenance));
    await this.load(this.propertyId());
  }
}

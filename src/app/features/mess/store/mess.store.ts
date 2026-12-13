import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { MenuDay, MessTimings, PropertyMessSchedule } from '@core/models';
import { MessApi } from '../api/mess.api';

interface MessState {
  schedules: PropertyMessSchedule[];
  enabledPropertyNames: string[];
  excludedCount: number;
  selectedPropertyId: string | null;
  editingDay: { propertyId: string; propertyName: string; day: MenuDay } | null;
  editingTimings: { propertyId: string; propertyName: string; timings: MessTimings } | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class MessStore {
  private readonly api = inject(MessApi);
  private requestCounter = 0;

  private readonly state = signal<MessState>({
    schedules: [],
    enabledPropertyNames: [],
    excludedCount: 0,
    selectedPropertyId: null,
    editingDay: null,
    editingTimings: null,
    loading: false,
    saving: false,
    error: null,
  });

  readonly schedules = computed(() => this.state().schedules);
  readonly enabledPropertyNames = computed(() => this.state().enabledPropertyNames);
  readonly excludedCount = computed(() => this.state().excludedCount);
  readonly selectedPropertyId = computed(() => this.state().selectedPropertyId);
  readonly selectedSchedule = computed(() => {
    const schedules = this.state().schedules;
    const selectedId = this.state().selectedPropertyId;
    return schedules.find((item) => item.propertyId === selectedId) ?? schedules[0] ?? null;
  });
  readonly editingDay = computed(() => this.state().editingDay);
  readonly editingTimings = computed(() => this.state().editingTimings);
  readonly loading = computed(() => this.state().loading);
  readonly saving = computed(() => this.state().saving);
  readonly error = computed(() => this.state().error);

  async load(propertyId = 'all'): Promise<void> {
    const requestId = ++this.requestCounter;
    this.state.update((current) => ({ ...current, loading: true, error: null }));
    try {
      const response = await firstValueFrom(this.api.getSchedule(propertyId));
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => {
        const keepSelected = response.properties.some((item) => item.propertyId === current.selectedPropertyId);
        return {
          ...current,
          schedules: response.properties,
          enabledPropertyNames: response.enabledPropertyNames,
          excludedCount: response.excludedCount,
          selectedPropertyId: keepSelected ? current.selectedPropertyId : (response.properties[0]?.propertyId ?? null),
          loading: false,
        };
      });
    } catch {
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => ({
        ...current,
        schedules: [],
        loading: false,
        error: 'Could not load mess menu for this scope.',
      }));
    }
  }

  selectProperty(propertyId: string): void {
    this.state.update((current) => ({ ...current, selectedPropertyId: propertyId }));
  }

  startEditDay(propertyId: string, propertyName: string, day: MenuDay): void {
    this.state.update((current) => ({ ...current, editingDay: { propertyId, propertyName, day } }));
  }

  startEditTimings(propertyId: string, propertyName: string, timings: MessTimings): void {
    this.state.update((current) => ({ ...current, editingTimings: { propertyId, propertyName, timings } }));
  }

  async saveDay(propertyId: string, weekday: number, meals: MenuDay['meals']): Promise<MenuDay> {
    this.state.update((current) => ({ ...current, saving: true }));
    try {
      const updated = await firstValueFrom(this.api.updateDay(propertyId, weekday, meals));
      this.state.update((current) => ({
        ...current,
        saving: false,
        editingDay: null,
        schedules: current.schedules.map((schedule) =>
          schedule.propertyId === propertyId
            ? {
                ...schedule,
                days: schedule.days.map((day) => (day.weekday === weekday ? updated : day)),
              }
            : schedule,
        ),
      }));
      return updated;
    } catch (error) {
      this.state.update((current) => ({ ...current, saving: false }));
      throw error;
    }
  }

  async saveTimings(propertyId: string, timings: MessTimings): Promise<MessTimings> {
    this.state.update((current) => ({ ...current, saving: true }));
    try {
      const updated = await firstValueFrom(this.api.updateTimings(propertyId, timings));
      this.state.update((current) => ({
        ...current,
        saving: false,
        editingTimings: null,
        schedules: current.schedules.map((schedule) =>
          schedule.propertyId === propertyId ? { ...schedule, timings: updated } : schedule,
        ),
      }));
      return updated;
    } catch (error) {
      this.state.update((current) => ({ ...current, saving: false }));
      throw error;
    }
  }
}

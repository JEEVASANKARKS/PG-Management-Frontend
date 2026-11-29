import { Injectable, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, startWith } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DateTimeService {
  private readonly currentInstant = signal(new Date());
  readonly now = this.currentInstant.asReadonly();
  readonly display = computed(() => new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(this.currentInstant()));

  constructor() {
    interval(30_000).pipe(
      startWith(0),
      takeUntilDestroyed()
    ).subscribe(() => this.currentInstant.set(new Date()));
  }
}

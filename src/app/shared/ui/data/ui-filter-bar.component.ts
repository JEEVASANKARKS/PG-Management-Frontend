import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { UiFilterChip } from './ui-data.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-filter-bar',
  template: `
    <div class="ui-filter-bar">
      <label class="ui-filter-search"><span aria-hidden="true">⌕</span><input type="search" [value]="search()" placeholder="Search" (input)="onSearch($event)" aria-label="Search" /></label>
      <div class="ui-filter-chips" aria-label="Filters">
        @for (chip of chips(); track chip.value) {
          <button type="button" [class.ui-filter-chip-active]="chip.active" [attr.aria-pressed]="chip.active ?? false" (click)="chipChange.emit(chip.value)">{{ chip.label }}</button>
        }
      </div>
      <button type="button" class="ui-filter-mobile" (click)="filtersOpen.emit()">Filters</button>
      <button type="button" class="ui-filter-clear" (click)="clear.emit()">Clear all</button>
    </div>
  `,
})
export class UiFilterBarComponent {
  readonly search = input('');
  readonly chips = input<UiFilterChip[]>([]);
  readonly searchChange = output<string>();
  readonly chipChange = output<string>();
  readonly clear = output<void>();
  readonly filtersOpen = output<void>();

  onSearch(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }
}

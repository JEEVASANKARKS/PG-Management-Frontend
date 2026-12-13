import { ScrollingModule } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { UiDataTableColumn } from './ui-data.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-data-table',
  imports: [ScrollingModule],
  template: `
    <div class="ui-data-table-wrap">
      @if (loading()) {
        <div class="ui-table-loading" role="status"><span class="ui-spinner"></span><span>Loading records...</span></div>
      } @else {
        @if (rows().length === 0) {
          <ng-content select="[empty]"></ng-content>
        } @else {
          <table class="ui-data-table">
            <thead><tr>
              @if (selectable()) {
                <th class="ui-table-select"><input type="checkbox" [checked]="allSelected()" (change)="toggleAll()" aria-label="Select all rows" /></th>
              }
              @for (column of columns(); track column.key) {
                <th [class.ui-table-align-right]="column.align === 'right'" [attr.scope]="'col'">
                  @if (column.sortable) {
                    <button type="button" class="ui-table-sort" (click)="sort(column.key)">
                      {{ column.label }}
                      <span aria-hidden="true">{{ sortKey() === column.key ? (sortDirection() === 'asc' ? '↑' : '↓') : '↕' }}</span>
                    </button>
                  } @else { {{ column.label }} }
                </th>
              }
              <th class="ui-table-actions"><span class="sr-only">Actions</span></th>
            </tr></thead>
            <tbody>
              @if (virtualScroll() && sortedRows().length > 50) {
                <tr>
                  <td [attr.colspan]="columns().length + (selectable() ? 2 : 1)" class="ui-table-virtual-cell">
                    <cdk-virtual-scroll-viewport itemSize="44" class="ui-table-virtual-viewport">
                      <div *cdkVirtualFor="let row of sortedRows(); let i = index" class="ui-table-virtual-row" [class.ui-table-row-selected]="isSelected(row)">
                        @for (column of columns(); track column.key) {
                          <span [class.ui-table-align-right]="column.align === 'right'">{{ display(row, column) }}</span>
                        }
                        @if (actionLabel()) { <button type="button" class="ui-table-action" (click)="action.emit(row)">{{ actionLabel() }}</button> }
                      </div>
                    </cdk-virtual-scroll-viewport>
                  </td>
                </tr>
              } @else {
                @for (row of sortedRows(); track trackRow(row, $index)) {
                  <tr [class.ui-table-row-selected]="isSelected(row)">
                    @if (selectable()) {
                      <td class="ui-table-select"><input type="checkbox" [checked]="isSelected(row)" (change)="toggleRow(row)" [attr.aria-label]="'Select row ' + ($index + 1)" /></td>
                    }
                    @for (column of columns(); track column.key) {
                      <td [attr.data-label]="column.label" [class.ui-table-align-right]="column.align === 'right'">{{ display(row, column) }}</td>
                    }
                    <td class="ui-table-actions">
                      @if (actionLabel()) { <button type="button" class="ui-table-action" (click)="action.emit(row)">{{ actionLabel() }}</button> }
                      @if (secondaryActionLabel()) { <button type="button" class="ui-table-action" (click)="secondaryAction.emit(row)">{{ secondaryActionLabel() }}</button> }
                      <ng-content select="[rowActions]"></ng-content>
                    </td>
                  </tr>
                }
              }
            </tbody>
          </table>
          <div class="ui-table-cards" aria-label="Data cards">
            @for (row of sortedRows(); track trackRow(row, $index)) {
              <article class="ui-table-card">
                @if (selectable()) {
                  <label class="ui-table-card-select"><input type="checkbox" [checked]="isSelected(row)" (change)="toggleRow(row)" /> Select</label>
                }
                @for (column of columns(); track column.key) {
                  <div><span>{{ column.label }}</span><strong>{{ display(row, column) }}</strong></div>
                }
                @if (actionLabel()) { <button type="button" class="ui-table-action" (click)="action.emit(row)">{{ actionLabel() }}</button> }
              </article>
            }
          </div>
        }
      }
    </div>
  `,
})
export class UiDataTableComponent<T extends object> {
  readonly columns = input.required<UiDataTableColumn<T>[]>();
  readonly rows = input<T[]>([]);
  readonly loading = input(false);
  readonly virtualScroll = input(false);
  readonly selectable = input(false);
  readonly rowId = input<keyof T & string>();
  readonly actionLabel = input('');
  readonly secondaryActionLabel = input('');

  readonly sortChange = output<{ key: keyof T & string; direction: 'asc' | 'desc' }>();
  readonly selectionChange = output<T[]>();
  readonly action = output<T>();
  readonly secondaryAction = output<T>();

  readonly sortKey = signal<(keyof T & string) | null>(null);
  readonly sortDirection = signal<'asc' | 'desc'>('asc');
  private readonly selected = signal<Set<string>>(new Set());

  readonly sortedRows = computed(() => {
    const key = this.sortKey();
    if (!key) return this.rows();
    const direction = this.sortDirection() === 'asc' ? 1 : -1;
    return [...this.rows()].sort((a, b) => {
      const av = String(a[key] ?? '').toLocaleLowerCase();
      const bv = String(b[key] ?? '').toLocaleLowerCase();
      return av.localeCompare(bv) * direction;
    });
  });

  readonly allSelected = computed(() => {
    const rows = this.rows();
    return rows.length > 0 && rows.every((row) => this.isSelected(row));
  });

  sort(key: keyof T & string): void {
    if (this.sortKey() === key) this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    else { this.sortKey.set(key); this.sortDirection.set('asc'); }
    this.sortChange.emit({ key, direction: this.sortDirection() });
  }

  display(row: T, column: UiDataTableColumn<T>): unknown {
    return row[column.key] ?? '';
  }

  trackRow(row: T, index: number): string {
    const key = this.rowId();
    return key ? String(row[key]) : String(index);
  }

  isSelected(row: T): boolean {
    return this.selected().has(this.rowKey(row));
  }

  toggleRow(row: T): void {
    const selected = new Set(this.selected());
    const key = this.rowKey(row);
    if (selected.has(key)) selected.delete(key); else selected.add(key);
    this.selected.set(selected);
    this.selectionChange.emit(this.rows().filter((item) => selected.has(this.rowKey(item))));
  }

  toggleAll(): void {
    const selected = new Set(this.selected());
    if (this.allSelected()) this.rows().forEach((row) => selected.delete(this.rowKey(row)));
    else this.rows().forEach((row) => selected.add(this.rowKey(row)));
    this.selected.set(selected);
    this.selectionChange.emit(this.rows().filter((item) => selected.has(this.rowKey(item))));
  }

  private rowKey(row: T): string {
    const key = this.rowId();
    return key ? String(row[key]) : JSON.stringify(row);
  }
}

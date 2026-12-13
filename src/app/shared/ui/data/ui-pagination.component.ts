import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-pagination',
  template: `
    <nav class="ui-pagination" aria-label="Pagination">
      <span class="ui-pagination-range">{{ start() }}–{{ end() }} of {{ total() }}</span>
      <label class="ui-pagination-size">Rows
        <select [value]="pageSize()" (change)="changeSize($event)" aria-label="Rows per page">
          @for (size of [10, 25, 50]; track size) { <option [value]="size">{{ size }}</option> }
        </select>
      </label>
      <button type="button" (click)="changePage(page() - 1)" [disabled]="page() <= 1" aria-label="Previous page">‹</button>
      @for (item of pages(); track item) {
        <button type="button" [attr.aria-current]="item === page() ? 'page' : null" [class.ui-pagination-active]="item === page()" (click)="changePage(item)">{{ item }}</button>
      }
      <button type="button" (click)="changePage(page() + 1)" [disabled]="page() >= pageCount()" aria-label="Next page">›</button>
    </nav>
  `,
})
export class UiPaginationComponent {
  readonly page = input(1);
  readonly pageSize = input(10);
  readonly total = input(0);
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  readonly start = computed(() => this.total() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1);
  readonly end = computed(() => Math.min(this.page() * this.pageSize(), this.total()));
  readonly pages = computed(() => {
    const count = this.pageCount();
    const current = this.page();
    const from = Math.max(1, current - 2);
    const to = Math.min(count, from + 4);
    return Array.from({ length: to - from + 1 }, (_, index) => from + index);
  });

  changePage(page: number): void {
    if (page >= 1 && page <= this.pageCount()) this.pageChange.emit(page);
  }

  changeSize(event: Event): void {
    this.pageSizeChange.emit(Number((event.target as HTMLSelectElement).value));
  }
}

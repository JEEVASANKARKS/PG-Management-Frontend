import { TestBed } from '@angular/core/testing';

import { UiPaginationComponent } from './ui-pagination.component';

describe('UiPaginationComponent', () => {
  it('calculates ranges and emits page changes', async () => {
    await TestBed.configureTestingModule({ imports: [UiPaginationComponent] }).compileComponents();
    const fixture = TestBed.createComponent(UiPaginationComponent);
    fixture.componentRef.setInput('page', 2);
    fixture.componentRef.setInput('pageSize', 10);
    fixture.componentRef.setInput('total', 37);
    fixture.detectChanges();

    expect(fixture.componentInstance.start()).toBe(11);
    expect(fixture.componentInstance.end()).toBe(20);
    expect(fixture.componentInstance.pageCount()).toBe(4);

    let page = 0;
    fixture.componentInstance.pageChange.subscribe((value) => { page = value; });
    fixture.componentInstance.changePage(3);
    expect(page).toBe(3);
  });
});

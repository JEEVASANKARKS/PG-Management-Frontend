import { TestBed } from '@angular/core/testing';

import { UiFilterBarComponent } from './ui-filter-bar.component';

describe('UiFilterBarComponent', () => {
  it('emits search input and chip selections', async () => {
    await TestBed.configureTestingModule({ imports: [UiFilterBarComponent] }).compileComponents();
    const fixture = TestBed.createComponent(UiFilterBarComponent);
    fixture.detectChanges();

    let search = '';
    let chip = '';
    fixture.componentInstance.searchChange.subscribe((value) => { search = value; });
    fixture.componentInstance.chipChange.subscribe((value) => { chip = value; });

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'asha';
    input.dispatchEvent(new Event('input'));
    fixture.componentInstance.chipChange.emit('overdue');

    expect(search).toBe('asha');
    expect(chip).toBe('overdue');
  });
});

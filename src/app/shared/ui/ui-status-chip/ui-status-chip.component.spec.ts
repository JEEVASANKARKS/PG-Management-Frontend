import { TestBed } from '@angular/core/testing';

import { UiStatusChipComponent } from './ui-status-chip.component';

describe('UiStatusChipComponent', () => {
  it('maps known statuses to semantic tones', async () => {
    await TestBed.configureTestingModule({ imports: [UiStatusChipComponent] }).compileComponents();
    const fixture = TestBed.createComponent(UiStatusChipComponent);
    fixture.componentRef.setInput('status', 'overdue');
    fixture.componentRef.setInput('label', 'Overdue');
    fixture.detectChanges();

    const chip = fixture.nativeElement.querySelector('.ui-status-chip') as HTMLElement;
    expect(chip.className).toContain('ui-status-chip--danger');
    expect(chip.textContent).toContain('Overdue');
  });
});

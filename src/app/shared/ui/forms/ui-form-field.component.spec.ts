import { TestBed } from '@angular/core/testing';

import { UiFormFieldComponent } from './ui-form-field.component';

describe('UiFormFieldComponent', () => {
  it('renders validation messaging as an alert', async () => {
    await TestBed.configureTestingModule({ imports: [UiFormFieldComponent] }).compileComponents();
    const fixture = TestBed.createComponent(UiFormFieldComponent);
    fixture.componentRef.setInput('label', 'Email');
    fixture.componentRef.setInput('forId', 'email');
    fixture.componentRef.setInput('error', 'Enter a valid email address.');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('valid email');
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { UiButtonComponent } from './ui-button.component';

@Component({ standalone: true, imports: [UiButtonComponent], template: `<ui-button variant="danger" size="lg" [loading]="true">Delete</ui-button>` })
class ButtonHostComponent {}

describe('UiButtonComponent', () => {
  it('renders the selected variant and loading accessibility state', async () => {
    await TestBed.configureTestingModule({ imports: [ButtonHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ButtonHostComponent);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.className).toContain('ui-button--danger');
    expect(button.className).toContain('ui-button--lg');
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });
});

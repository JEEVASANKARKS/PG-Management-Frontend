import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TestBed } from '@angular/core/testing';

import { UiInputComponent } from './ui-input.component';

@Component({ standalone: true, imports: [ReactiveFormsModule, UiInputComponent], template: `<ui-input id="name" [formControl]="control" />` })
class InputHostComponent { readonly control = new FormControl('Initial'); }

describe('UiInputComponent', () => {
  it('implements reactive form value and disabled state', async () => {
    await TestBed.configureTestingModule({ imports: [InputHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(InputHostComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('Initial');

    input.value = 'Updated';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.control.value).toBe('Updated');

    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
  });
});

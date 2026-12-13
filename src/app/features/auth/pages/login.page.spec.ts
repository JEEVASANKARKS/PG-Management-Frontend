import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LoginPageComponent } from './login.page';

describe('LoginPageComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('validates credentials and fills demo accounts', () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.form.controls.email.setValue('invalid');
    component.form.controls.password.setValue('short');
    component.submit();
    expect(component.form.invalid).toBe(true);

    component.fillDemo(component.demoAccounts[0]);
    expect(component.form.controls.email.value).toBe('admin@demo.pg');
    expect(component.form.controls.password.value).toBe('demo1234');
  });
});

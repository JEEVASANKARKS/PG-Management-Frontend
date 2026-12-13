import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ThemeService } from '@core/theme';
import { environment } from '@env/environment';
import { TplAuthComponent } from '@shared/templates';
import { ToastService, UiButtonComponent, UiFormFieldComponent, UiInputComponent } from '@shared/ui';

interface DemoAccount {
  role: 'Admin' | 'Manager' | 'Tenant';
  email: string;
  description: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, TplAuthComponent, UiButtonComponent, UiFormFieldComponent, UiInputComponent],
  templateUrl: './login.page.html',
  styleUrl: './login.page.css',
})
export class LoginPageComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toasts = inject(ToastService);
  readonly demoMode = environment.demoMode;
  readonly pending = signal(false);
  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
  });
  readonly demoAccounts: DemoAccount[] = [
    { role: 'Admin', email: 'admin@demo.pg', description: 'Full workspace access' },
    { role: 'Manager', email: 'manager@demo.pg', description: 'Assigned properties' },
    { role: 'Tenant', email: 'tenant1@demo.pg', description: 'Resident account' },
  ];

  fillDemo(account: DemoAccount): void {
    this.form.patchValue({ email: account.email, password: 'demo1234' });
  }

  async submit(): Promise<void> {
    if (this.pending() || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.pending.set(true);
    try {
      const user = await firstValueFrom(this.auth.login(this.form.controls.email.value, this.form.controls.password.value));
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      await this.router.navigateByUrl(returnUrl && returnUrl.startsWith('/') ? returnUrl : this.auth.roleHome(user));
    } catch {
      this.toasts.show('Invalid email or password.', 'error');
    } finally {
      this.pending.set(false);
    }
  }

  toggleTheme(): void { this.theme.toggle(); }
}

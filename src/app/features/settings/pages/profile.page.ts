import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '@core/auth';
import { ThemeService } from '@core/theme';
import { UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiKeyValueComponent, UiKeyValue, ToastService } from '@shared/ui';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '@core/http';
import { User } from '@core/models';
import { firstValueFrom } from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-profile-page',
  imports: [ReactiveFormsModule, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiKeyValueComponent],
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.css',
})
export class ProfilePageComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  private readonly http = inject(HttpClient);
  private readonly toasts = inject(ToastService);
  readonly saving = signal(false);
  readonly form = new FormGroup({
    name: new FormControl(this.auth.user()?.name ?? '', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl(this.auth.user()?.phone ?? '', { nonNullable: true }),
  });
  readonly isTenant = computed(() => this.auth.user()?.role === 'tenant');
  readonly stay = computed<UiKeyValue[]>(() => this.isTenant()
    ? [{ label: 'Stay status', value: 'Active' }, { label: 'Property context', value: 'Assigned property' }]
    : []);

  async save(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    try {
      const response = await firstValueFrom(this.http.patch<ApiResponse<User>>('/api/v1/auth/profile', this.form.getRawValue(), { params: { latency: '0' } }));
      this.auth.user.set(response.data);
      this.toasts.show('Profile updated.', 'success');
    } catch {
      this.toasts.show('Could not update profile.', 'error');
    } finally {
      this.saving.set(false);
    }
  }
}

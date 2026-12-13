import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { AuthService } from '@core/auth';
import { ThemeService } from '@core/theme';
import { UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiKeyValueComponent, UiKeyValue, ToastService } from '@shared/ui';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '@core/http';
import { User } from '@core/models';
import { firstValueFrom } from 'rxjs';
import { KycDocument } from '@core/models';
import { UiFilePickerComponent } from '@shared/ui';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-profile-page',
  imports: [FormsModule, ReactiveFormsModule, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiKeyValueComponent, UiFilePickerComponent],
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
    kyc: new FormControl<KycDocument | null>(null),
  });
  readonly isTenant = computed(() => this.auth.user()?.role === 'tenant');
  readonly stay = computed<UiKeyValue[]>(() => this.isTenant()
    ? [{ label: 'Stay status', value: 'Active' }, { label: 'Property context', value: 'Assigned property' }]
    : []);
  readonly kycFile = signal<KycDocument | null>(null);
  readonly kycType = 'id_proof';

  setKycFile(file: unknown): void {
    if (!file || typeof file !== 'object') { this.kycFile.set(null); return; }
    const metadata = file as { name: string; type: string; size: number };
    this.kycFile.set({ id: `kyc_${Date.now()}`, type: 'id_proof', fileName: metadata.name, status: 'pending' });
  }

  async submitKyc(): Promise<void> {
    const tenantId = this.auth.user()?.tenantId;
    const document = this.kycFile();
    if (!tenantId || !document) return;
    const metadata = document as unknown as { name?: string; fileName?: string };
    const payload: KycDocument = { id: `kyc_${Date.now()}`, type: 'id_proof', fileName: metadata.fileName ?? metadata.name ?? 'document', status: 'pending' };
    await firstValueFrom(this.http.post<ApiResponse<User>>(`/api/v1/tenants/${tenantId}/kyc`, payload, { params: { latency: '0' } }))
      .then(() => this.toasts.show('KYC document submitted.', 'success'))
      .catch(() => this.toasts.show('Could not submit KYC document.', 'error'));
  }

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

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { ThemeMode, ThemeService } from '@core/theme';
import {
  UiAvatarComponent,
  UiAvatarGroupComponent,
  UiBadgeComponent,
  UiButtonComponent,
  UiCardComponent,
  UiDividerComponent,
  UiIconButtonComponent,
  UiProgressComponent,
  UiSkeletonComponent,
  UiSpinnerComponent,
  UiStatCardComponent,
  UiStatusChipComponent,
  UiTooltipComponent,
  UiCheckboxComponent,
  UiDateInputComponent,
  UiFilePickerComponent,
  UiFormFieldComponent,
  UiInputComponent,
  UiMoneyInputComponent,
  UiRadioGroupComponent,
  UiSearchInputComponent,
  UiSelectComponent,
  UiSwitchComponent,
  UiTextareaComponent,
  UiOption,
  UiConfirmDialogComponent,
  UiDialogPanelComponent,
  UiDialogService,
  UiDrawerPanelComponent,
  UiDrawerService,
  UiMenuComponent,
  UiMenuItemComponent,
  UiPopoverComponent,
  ToastService,
} from '@shared/ui';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, UiAvatarComponent, UiAvatarGroupComponent, UiBadgeComponent, UiButtonComponent, UiCardComponent, UiDividerComponent, UiIconButtonComponent, UiProgressComponent, UiSkeletonComponent, UiSpinnerComponent, UiStatCardComponent, UiStatusChipComponent, UiTooltipComponent, UiCheckboxComponent, UiDateInputComponent, UiFilePickerComponent, UiFormFieldComponent, UiInputComponent, UiMoneyInputComponent, UiRadioGroupComponent, UiSearchInputComponent, UiSelectComponent, UiSwitchComponent, UiTextareaComponent, UiMenuComponent, UiMenuItemComponent, UiPopoverComponent],
  selector: 'app-kit-page',
  templateUrl: './kit-page.component.html',
  styleUrl: './kit-page.component.css',
})
export class KitPageComponent {
  readonly theme = inject(ThemeService);
  private readonly dialogs = inject(UiDialogService);
  private readonly drawers = inject(UiDrawerService);
  private readonly toasts = inject(ToastService);
  readonly demoForm = new FormGroup({
    name: new FormControl('Asha Kumar'),
    email: new FormControl('asha@example.com'),
    notes: new FormControl(''),
    property: new FormControl('sunrise'),
    gender: new FormControl('female'),
    enabled: new FormControl(true),
    search: new FormControl(''),
    date: new FormControl('2026-12-12'),
    amount: new FormControl<number | null>(125000),
  });
  readonly propertyOptions: UiOption[] = [{ value: 'sunrise', label: 'Sunrise Residency' }, { value: 'lotus', label: 'Lotus Court' }, { value: 'urban', label: 'Urban Nest' }];
  readonly genderOptions: UiOption[] = [{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }, { value: 'other', label: 'Other' }];
  readonly modes: ThemeMode[] = ['light', 'dark', 'system'];
  readonly swatches = [
    ['Page', 'var(--color-bg)'],
    ['Surface', 'var(--color-surface)'],
    ['Brand', 'var(--color-brand)'],
    ['Success', 'var(--color-success)'],
    ['Warning', 'var(--color-warning)'],
    ['Danger', 'var(--color-danger)'],
  ] as const;

  setMode(mode: ThemeMode): void {
    this.theme.setMode(mode);
  }

  openDialog(): void { this.dialogs.open(UiDialogPanelComponent, { data: { title: 'A focused dialog', message: 'Escape closes this dialog and focus returns to the trigger.' } }); }
  openConfirm(): void { this.dialogs.open(UiConfirmDialogComponent, { data: { title: 'Delete demo item?', message: 'This destructive action requires typed confirmation.', typedConfirmation: 'DELETE' }, role: 'alertdialog' }); }
  openDrawer(): void { this.drawers.open(UiDrawerPanelComponent); }
  showToast(type: 'success' | 'error' | 'info' | 'warning'): void { this.toasts.show(`${type[0].toUpperCase()}${type.slice(1)} feedback`, type); }
}

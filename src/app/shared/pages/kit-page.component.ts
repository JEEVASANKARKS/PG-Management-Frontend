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
  UiDataTableComponent,
  UiDataTableColumn,
  UiFilterBarComponent,
  UiFilterChip,
  UiPaginationComponent,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiTabsComponent,
  UiTabItem,
  UiStepperComponent,
  UiStepperItem,
  UiTimelineComponent,
  UiTimelineItem,
  UiBreadcrumbComponent,
  UiKeyValueComponent,
  UiKeyValue,
  UiSparklineComponent,
  UiBarChartComponent,
  UiDonutComponent,
  UiLineChartComponent,
  UiOccupancyBarComponent,
  ChartBarItem,
  ChartPoint,
  ChartSeries,
} from '@shared/ui';
import {
  TplDashboardPageComponent,
  TplListPageComponent,
  TplDetailPageComponent,
  TplFormPageComponent,
  TplOccupancyPageComponent,
  TplSettingsPageComponent,
  TplStatePageComponent,
  TplAuthComponent,
} from '@shared/templates';

interface KitTenantRow {
  tenant: string;
  property: string;
  status: string;
  due: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, UiAvatarComponent, UiAvatarGroupComponent, UiBadgeComponent, UiButtonComponent, UiCardComponent, UiDividerComponent, UiIconButtonComponent, UiProgressComponent, UiSkeletonComponent, UiSpinnerComponent, UiStatCardComponent, UiStatusChipComponent, UiTooltipComponent, UiCheckboxComponent, UiDateInputComponent, UiFilePickerComponent, UiFormFieldComponent, UiInputComponent, UiMoneyInputComponent, UiRadioGroupComponent, UiSearchInputComponent, UiSelectComponent, UiSwitchComponent, UiTextareaComponent, UiMenuComponent, UiMenuItemComponent, UiPopoverComponent, UiDataTableComponent, UiFilterBarComponent, UiPaginationComponent, UiEmptyStateComponent, UiErrorStateComponent, UiTabsComponent, UiStepperComponent, UiTimelineComponent, UiBreadcrumbComponent, UiKeyValueComponent, UiSparklineComponent, UiBarChartComponent, UiDonutComponent, UiLineChartComponent, UiOccupancyBarComponent, TplDashboardPageComponent, TplListPageComponent, TplDetailPageComponent, TplFormPageComponent, TplOccupancyPageComponent, TplSettingsPageComponent, TplStatePageComponent, TplAuthComponent],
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
  readonly tenantColumns: UiDataTableColumn<KitTenantRow>[] = [
    { key: 'tenant', label: 'Tenant', sortable: true },
    { key: 'property', label: 'Property', sortable: true },
    { key: 'status', label: 'Status' },
    { key: 'due', label: 'Due', align: 'right', sortable: true },
  ];
  readonly tenantRows: KitTenantRow[] = [
    { tenant: 'Asha Kumar', property: 'Sunrise Residency', status: 'Paid', due: '₹8,500' },
    { tenant: 'Ravi Singh', property: 'Lotus Court', status: 'Pending', due: '₹12,000' },
    { tenant: 'Maya Patel', property: 'Urban Nest', status: 'Overdue', due: '₹9,250' },
  ];
  readonly filterChips: UiFilterChip[] = [
    { label: 'All', value: 'all', active: true },
    { label: 'Paid', value: 'paid' },
    { label: 'Overdue', value: 'overdue' },
  ];
  readonly tabs: UiTabItem[] = [
    { label: 'Overview', value: 'overview' },
    { label: 'Spaces', value: 'spaces', badge: 12 },
    { label: 'Packages', value: 'packages' },
  ];
  readonly stepper: UiStepperItem[] = [
    { label: 'Personal', complete: true },
    { label: 'Stay', complete: true },
    { label: 'KYC', active: true },
    { label: 'Review' },
  ];
  readonly timeline: UiTimelineItem[] = [
    { at: '10 Dec, 09:30', title: 'Allocation created', detail: 'Bed A-12 was assigned', tone: 'brand' },
    { at: '11 Dec, 14:15', title: 'KYC verified', detail: 'Identity documents approved', tone: 'success' },
  ];
  readonly keyValues: UiKeyValue[] = [
    { label: 'Property', value: 'Sunrise Residency' },
    { label: 'Room', value: 'A-12' },
  ];
  readonly sparklineValues = [18, 24, 21, 32, 29, 38, 42];
  readonly barItems: ChartBarItem[] = [
    { label: 'Jul', values: [32, 18] },
    { label: 'Aug', values: [38, 22] },
    { label: 'Sep', values: [44, 28] },
    { label: 'Oct', values: [52, 24] },
  ];
  readonly donutItems: ChartPoint[] = [
    { label: 'Occupied', value: 77 },
    { label: 'Vacant', value: 18 },
    { label: 'Maintenance', value: 5 },
  ];
  readonly lineSeries: ChartSeries[] = [
    { label: 'Collected', values: [42, 55, 48, 68, 74, 82], tone: 'brand' },
    { label: 'Billed', values: [58, 62, 66, 72, 78, 88], tone: 'teal' },
  ];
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

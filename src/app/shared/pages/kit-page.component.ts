import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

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
} from '@shared/ui';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UiAvatarComponent, UiAvatarGroupComponent, UiBadgeComponent, UiButtonComponent, UiCardComponent, UiDividerComponent, UiIconButtonComponent, UiProgressComponent, UiSkeletonComponent, UiSpinnerComponent, UiStatCardComponent, UiStatusChipComponent, UiTooltipComponent],
  selector: 'app-kit-page',
  templateUrl: './kit-page.component.html',
  styleUrl: './kit-page.component.css',
})
export class KitPageComponent {
  readonly theme = inject(ThemeService);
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
}

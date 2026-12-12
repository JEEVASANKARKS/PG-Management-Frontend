import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { OverlayRef } from '@angular/cdk/overlay';

import { UI_DRAWER_REF } from './drawer.service';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-drawer-panel', template: `<aside class="ui-drawer" role="dialog" aria-modal="true" aria-label="Drawer"><div class="ui-drawer-handle" aria-hidden="true"></div><header><h2>Details</h2><button type="button" class="ui-icon-button" aria-label="Close drawer" (click)="close()">×</button></header><div class="ui-drawer-body"><ng-content></ng-content><p>Drawer content</p></div></aside>` })
export class UiDrawerPanelComponent {
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  protected close(): void { this.ref.dispose(); }
}

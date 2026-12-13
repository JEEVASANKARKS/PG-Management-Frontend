import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, Injector, inject } from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';

export const UI_DRAWER_REF = new InjectionToken<OverlayRef>('UI_DRAWER_REF');

@Injectable({ providedIn: 'root' })
export class UiDrawerService {
  private readonly overlay = inject(Overlay);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);

  open<T>(component: ComponentType<T>): OverlayRef {
    const opener = this.document.activeElement instanceof HTMLElement ? this.document.activeElement : null;
    const ref = this.overlay.create({ hasBackdrop: true, backdropClass: 'ui-overlay-backdrop', panelClass: 'ui-drawer-overlay', positionStrategy: this.overlay.position().global().right('0').top('0').bottom('0') });
    ref.backdropClick().subscribe(() => ref.dispose());
    ref.keydownEvents().subscribe((event) => { if (event.key === 'Escape') ref.dispose(); });
    ref.detachments().subscribe(() => opener?.focus());
    ref.attach(new ComponentPortal(component, null, Injector.create({ parent: this.injector, providers: [{ provide: UI_DRAWER_REF, useValue: ref }] })));
    const firstFocusable = ref.overlayElement.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    firstFocusable?.focus();
    return ref;
  }
}

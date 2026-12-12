import { Injectable, InjectionToken, Injector, inject } from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';

export const UI_DRAWER_REF = new InjectionToken<OverlayRef>('UI_DRAWER_REF');

@Injectable({ providedIn: 'root' })
export class UiDrawerService {
  private readonly overlay = inject(Overlay);
  private readonly injector = inject(Injector);
  open<T>(component: ComponentType<T>): OverlayRef {
    const ref = this.overlay.create({ hasBackdrop: true, backdropClass: 'ui-overlay-backdrop', panelClass: 'ui-drawer-overlay', positionStrategy: this.overlay.position().global().right('0').top('0').bottom('0') });
    ref.backdropClick().subscribe(() => ref.dispose());
    ref.keydownEvents().subscribe((event) => { if (event.key === 'Escape') ref.dispose(); });
    ref.attach(new ComponentPortal(component, null, Injector.create({ parent: this.injector, providers: [{ provide: UI_DRAWER_REF, useValue: ref }] })));
    return ref;
  }
}

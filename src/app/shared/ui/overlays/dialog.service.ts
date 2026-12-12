import { Injectable, inject } from '@angular/core';
import { Dialog, DialogConfig, DialogRef } from '@angular/cdk/dialog';
import { ComponentType } from '@angular/cdk/portal';

@Injectable({ providedIn: 'root' })
export class UiDialogService {
  private readonly dialog = inject(Dialog);
  open<T, D = unknown, R = unknown>(component: ComponentType<T>, config: Partial<DialogConfig<D, DialogRef<R, T>>> = {}): DialogRef<R, T> {
    return this.dialog.open(component, { ...config, panelClass: ['ui-dialog-panel', ...(config.panelClass ? [config.panelClass].flat() : [])] });
  }
}

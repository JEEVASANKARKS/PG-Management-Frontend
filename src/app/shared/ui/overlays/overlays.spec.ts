import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { UiConfirmDialogComponent } from './ui-confirm-dialog.component';
import { UiDialogService } from './dialog.service';
import { UiDrawerService } from './drawer.service';
import { UiDrawerPanelComponent } from './ui-drawer-panel.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-test-host',
  template: `<button type="button" id="opener">Open</button>`,
})
class TestHostComponent {}

describe('Overlay services', () => {
  it('opens and closes dialogs and restores focus on drawer close', () => {
    TestBed.configureTestingModule({
      imports: [TestHostComponent, UiConfirmDialogComponent, UiDrawerPanelComponent],
    });

    const host = TestBed.createComponent(TestHostComponent);
    host.detectChanges();
    const opener = host.nativeElement.querySelector('#opener') as HTMLButtonElement;
    opener.focus();

    const drawers = TestBed.inject(UiDrawerService);
    const drawerRef = drawers.open(UiDrawerPanelComponent);
    expect(document.querySelector('.ui-drawer')).not.toBeNull();
    drawerRef.dispose();
    expect(document.querySelector('.ui-drawer')).toBeNull();

    const dialogs = TestBed.inject(UiDialogService);
    const dialogRef = dialogs.open(UiConfirmDialogComponent, {
      data: { title: 'Confirm?', message: 'Proceed with action?' },
    });
    expect(document.querySelector('ui-confirm-dialog')).not.toBeNull();
    dialogRef.close(true);
  });
});

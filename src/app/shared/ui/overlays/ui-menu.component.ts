import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CdkMenu, CdkMenuItem } from '@angular/cdk/menu';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, imports: [CdkMenu], selector: 'ui-menu', template: `<div class="ui-menu" cdkMenu><ng-content></ng-content></div>` })
export class UiMenuComponent {}

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, imports: [CdkMenuItem], selector: 'ui-menu-item', template: `<button class="ui-menu-item" cdkMenuItem type="button"><ng-content></ng-content></button>` })
export class UiMenuItemComponent {}

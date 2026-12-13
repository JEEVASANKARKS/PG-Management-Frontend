import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TplStatePageComponent } from '@shared/templates';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-forbidden-page',
  imports: [RouterLink, TplStatePageComponent],
  template: `<app-tpl-state-page kind="403" title="Access denied" description="You do not have permission to view this page."><a class="state-home-link" [routerLink]="homeLink">Return home</a></app-tpl-state-page>`,
  styleUrl: './state-pages.component.css',
})
export class ForbiddenPageComponent {
  readonly homeLink = '/';
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-not-found-page',
  imports: [RouterLink, TplStatePageComponent],
  template: `<app-tpl-state-page kind="404" title="Page not found" description="The page you requested does not exist or has moved."><a class="state-home-link" [routerLink]="homeLink">Return home</a></app-tpl-state-page>`,
  styleUrl: './state-pages.component.css',
})
export class NotFoundPageComponent {
  readonly homeLink = '/';
}

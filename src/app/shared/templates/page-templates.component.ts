import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-dashboard-page',
  template: `<main class="tpl-dashboard"><header><ng-content select="[title]"></ng-content><ng-content select="[actions]"></ng-content></header><section class="tpl-kpis"><ng-content select="[kpis]"></ng-content></section><section class="tpl-dashboard-grid"><ng-content></ng-content></section></main>`,
})
export class TplDashboardPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-list-page',
  template: `<main class="tpl-list"><header><ng-content select="[title]"></ng-content><ng-content select="[actions]"></ng-content></header><ng-content select="[filters]"></ng-content><section class="tpl-list-content"><ng-content></ng-content></section><ng-content select="[pagination]"></ng-content></main>`,
})
export class TplListPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-detail-page',
  template: `<main class="tpl-detail"><header><ng-content select="[title]"></ng-content><ng-content select="[actions]"></ng-content></header><ng-content select="[tabs]"></ng-content><div class="tpl-detail-grid"><section><ng-content></ng-content></section><aside><ng-content select="[aside]"></ng-content></aside></div></main>`,
})
export class TplDetailPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-form-page',
  template: `<main class="tpl-form"><header><ng-content select="[title]"></ng-content></header><div class="tpl-form-content"><ng-content></ng-content></div><footer class="tpl-form-actions"><ng-content select="[actions]"></ng-content></footer></main>`,
})
export class TplFormPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-occupancy-page',
  template: `<main class="tpl-occupancy"><header><ng-content select="[title]"></ng-content></header><ng-content select="[filters]"></ng-content><ng-content select="[legend]"></ng-content><section><ng-content></ng-content></section></main>`,
})
export class TplOccupancyPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-settings-page',
  template: `<main class="tpl-settings"><aside><ng-content select="[navigation]"></ng-content></aside><section><ng-content></ng-content></section></main>`,
})
export class TplSettingsPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-state-page',
  template: `<main class="tpl-state"><ng-content></ng-content></main>`,
})
export class TplStatePageComponent {}

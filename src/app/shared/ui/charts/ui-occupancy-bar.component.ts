import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-occupancy-bar',
  template: `
    <figure class="ui-chart ui-occupancy" [attr.aria-label]="ariaLabel()">
      <div class="ui-occupancy-track" role="img" [attr.aria-label]="occupied() + '% occupied'">
        <span class="ui-occupancy-filled" [style.width.%]="occupied()"></span>
      </div>
      <figcaption><strong>{{ occupied() }}% occupied</strong><span>{{ vacant() }}% vacant</span></figcaption>
      <table class="sr-only"><caption>{{ ariaLabel() }}</caption><tbody><tr><th>Occupied</th><td>{{ occupied() }}%</td></tr><tr><th>Vacant</th><td>{{ vacant() }}%</td></tr></tbody></table>
    </figure>
  `,
})
export class UiOccupancyBarComponent {
  readonly occupied = input(0);
  readonly ariaLabel = input('Occupancy');
  vacant(): number { return Math.max(0, 100 - this.occupied()); }
}

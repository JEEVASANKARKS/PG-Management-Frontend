import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChartPoint } from './chart.types';
import { donutSegments } from './chart.math';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-donut',
  template: `
    <figure class="ui-chart ui-donut" [attr.aria-label]="ariaLabel()">
      <svg viewBox="0 0 180 180" role="img">
        <circle class="ui-donut-track" cx="90" cy="90" r="58" />
        @for (segment of segments(); track $index) {
          <circle [class]="'ui-donut-segment ui-chart-tone-' + $index" cx="90" cy="90" r="58"
            [attr.stroke-dasharray]="segment.length + ' ' + 364.42"
            [attr.stroke-dashoffset]="segment.offset" />
        }
        <text class="ui-donut-value" x="90" y="86" text-anchor="middle">{{ total() }}</text>
        <text class="ui-donut-label" x="90" y="104" text-anchor="middle">Total</text>
      </svg>
      <table class="sr-only"><caption>{{ ariaLabel() }}</caption><tbody>@for (item of items(); track item.label) { <tr><th>{{ item.label }}</th><td>{{ item.value }}</td></tr> }</tbody></table>
    </figure>
  `,
})
export class UiDonutComponent {
  readonly items = input<ChartPoint[]>([]);
  readonly ariaLabel = input('Donut chart');

  total(): number {
    return this.items().reduce((sum, item) => sum + item.value, 0);
  }

  segments(): { offset: number; length: number }[] {
    return donutSegments(this.items().map((item) => item.value), 58, 2 * Math.PI * 58);
  }
}

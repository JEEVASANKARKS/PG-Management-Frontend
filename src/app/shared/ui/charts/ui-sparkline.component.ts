import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { linePath } from './chart.math';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-sparkline',
  template: `
    <figure class="ui-chart ui-sparkline" [attr.aria-label]="ariaLabel()">
      <svg viewBox="0 0 160 48" role="img" preserveAspectRatio="none">
        <path class="ui-sparkline-area" [attr.d]="areaPath()" />
        <path class="ui-sparkline-line" [attr.d]="path()" />
        @if (values().length) { <circle class="ui-sparkline-point" [attr.cx]="160 - 8" [attr.cy]="lastY()" r="3" /> }
      </svg>
      <table class="sr-only"><caption>{{ ariaLabel() }}</caption><tbody>@for (value of values(); track $index) { <tr><th scope="row">{{ $index + 1 }}</th><td>{{ value }}</td></tr> }</tbody></table>
    </figure>
  `,
})
export class UiSparklineComponent {
  readonly values = input<number[]>([]);
  readonly ariaLabel = input('Sparkline');
  readonly path = computed(() => linePath(this.values(), 160, 48));
  readonly areaPath = computed(() => this.path() ? `${this.path()} L 152 48 L 8 48 Z` : '');
  readonly lastY = computed(() => {
    const values = this.values();
    if (!values.length) return 24;
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const value = values[values.length - 1];
    return 48 - ((value - min) / (Math.max(max - min, 1))) * 40;
  });
}

import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChartSeries } from './chart.types';
import { linePath } from './chart.math';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-line-chart',
  template: `
    <figure class="ui-chart ui-line-chart" [attr.aria-label]="ariaLabel()">
      <svg viewBox="0 0 320 180" role="img">
        @for (series of series(); track series.label) {
          <path [class]="toneClass(series.tone, $index)" [attr.d]="path(series.values)" fill="none">
            <title>{{ series.label }}</title>
          </path>
          @for (value of series.values; track $index) {
            <circle [class]="toneClass(series.tone, $index)" [attr.cx]="20 + $index * (280 / (series.values.length - 1))" [attr.cy]="pointY(value)" r="3"><title>{{ series.label }}: {{ value }}</title></circle>
          }
        }
      </svg>
      <div class="ui-chart-legend" aria-label="Chart legend">
        @for (series of series(); track series.label) { <span><i [class]="toneClass(series.tone, $index)" aria-hidden="true"></i>{{ series.label }}</span> }
      </div>
      <table class="sr-only"><caption>{{ ariaLabel() }}</caption><tbody>@for (series of series(); track series.label) { @for (value of series.values; track $index) { <tr><th>{{ series.label }}</th><td>{{ value }}</td></tr> } }</tbody></table>
    </figure>
  `,
})
export class UiLineChartComponent {
  readonly series = input<ChartSeries[]>([]);
  readonly ariaLabel = input('Line chart');
  readonly allValues = computed(() => this.series().flatMap((item) => item.values));

  path(values: number[]): string { return linePath(values, 320, 180, 20); }
  toneClass(tone: ChartSeries['tone'] | undefined, index: number): string {
    return `ui-chart-tone-${tone ?? ['brand', 'teal', 'amber', 'pink', 'sky', 'lime'][index % 6]}`;
  }
  pointY(value: number): number {
    const all = this.allValues();
    const max = Math.max(...all, 1);
    const min = Math.min(...all, 0);
    return 180 - ((value - min) / Math.max(max - min, 1)) * 160 - 10;
  }
}

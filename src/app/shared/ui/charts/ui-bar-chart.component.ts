import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ChartBarItem } from './chart.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-bar-chart',
  template: `
    <figure class="ui-chart ui-bar-chart" [attr.aria-label]="ariaLabel()">
      <svg viewBox="0 0 320 180" role="img">
        @for (item of items(); track item.label; let group = $index) {
          @if (stacked()) {
            @for (value of item.values; track $index; let series = $index) {
              <rect class="ui-chart-tone-{{ series }}" [attr.x]="40 + group * 62" [attr.y]="150 - barTop(item.values, series)" [attr.width]="32" [attr.height]="barHeight(value)">
                <title>{{ item.label }}: {{ value }}</title>
              </rect>
            }
          } @else {
            @for (value of item.values; track $index; let series = $index) {
              <rect class="ui-chart-tone-{{ series }}" [attr.x]="40 + group * 62 + series * 11" [attr.y]="150 - barHeight(value)" width="9" [attr.height]="barHeight(value)">
                <title>{{ item.label }}: {{ value }}</title>
              </rect>
            }
          }
          <text class="ui-chart-label" [attr.x]="56 + group * 62" y="174" text-anchor="middle">{{ item.label }}</text>
        }
      </svg>
      <table class="sr-only"><caption>{{ ariaLabel() }}</caption><thead><tr><th>Category</th><th>Value</th></tr></thead><tbody>@for (item of items(); track item.label) { @for (value of item.values; track $index) { <tr><th>{{ item.label }}</th><td>{{ value }}</td></tr> } }</tbody></table>
    </figure>
  `,
})
export class UiBarChartComponent {
  readonly items = input<ChartBarItem[]>([]);
  readonly stacked = input(false);
  readonly ariaLabel = input('Bar chart');

  barHeight(value: number): number {
    return Math.max(2, value * 1.25);
  }

  barTop(values: number[], index: number): number {
    const total = values.slice(0, index + 1).reduce((sum, value) => sum + value, 0);
    return total * 1.25;
  }
}

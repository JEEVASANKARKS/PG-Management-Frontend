import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  template: '<main><h1>{{ title }}</h1><p>This area arrives in {{ session }}.</p></main>',
})
export class RoutePlaceholderComponent {
  private readonly route = inject(ActivatedRoute);
  readonly title = this.route.snapshot.data['title'] as string;
  readonly session = (this.route.snapshot.data['session'] as string | undefined) ?? 'a later session';
}

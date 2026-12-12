import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-avatar',
  template: `<span class="ui-avatar" [class]="'ui-avatar--' + size()" [attr.aria-label]="name()" [attr.title]="name()">{{ initials() }}</span>`,
})
export class UiAvatarComponent {
  readonly name = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  protected readonly initials = computed(() => this.name().split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase());
}

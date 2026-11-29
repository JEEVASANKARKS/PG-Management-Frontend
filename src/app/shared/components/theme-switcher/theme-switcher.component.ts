import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../../core/preferences/theme.service';

@Component({
  selector: 'app-theme-switcher',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './theme-switcher.component.html'
})
export class ThemeSwitcherComponent {
  readonly theme = inject(ThemeService);

  setTheme(value: string): void {
    this.theme.setTheme(value);
  }
}

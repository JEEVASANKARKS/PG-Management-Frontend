import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiToastHostComponent } from '@shared/ui';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, UiToastHostComponent],
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent {}

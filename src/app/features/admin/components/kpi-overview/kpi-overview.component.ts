import { Component, inject } from '@angular/core';
import { AdminStateService } from '../../services/admin-state.service';

@Component({
  selector: 'app-kpi-overview',
  standalone: true,
  templateUrl: './kpi-overview.component.html'
})
export class KpiOverviewComponent {
  readonly state = inject(AdminStateService);
}

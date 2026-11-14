import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { BedOccupancyGridComponent } from '../bed-occupancy-grid/bed-occupancy-grid.component';
import { FinancialLedgerComponent } from '../financial-ledger/financial-ledger.component';
import { KpiOverviewComponent } from '../kpi-overview/kpi-overview.component';
import { PropertyTableComponent } from '../property-table/property-table.component';
import { RoomGridComponent } from '../room-grid/room-grid.component';
import { AdminStateService } from '../../services/admin-state.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [KpiOverviewComponent, PropertyTableComponent, RoomGridComponent, BedOccupancyGridComponent, FinancialLedgerComponent],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent {
  readonly state = inject(AdminStateService);
}

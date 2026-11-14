import { Component, inject } from '@angular/core';
import { AdminStateService } from '../../services/admin-state.service';
import { AssetCategory, AssetStatus, InventoryAsset } from '../../models/admin.models';

@Component({
  selector: 'app-inventory-management',
  standalone: true,
  templateUrl: './inventory-management.component.html'
})
export class InventoryManagementComponent {
  readonly state = inject(AdminStateService);
  readonly categories: Array<AssetCategory | 'All'> = ['All', 'AC', 'Geyser', 'Smart TV', 'Mattress', 'Study table'];
  selectedCategory: AssetCategory | 'All' = 'All';

  filteredAssets(): InventoryAsset[] {
    return this.selectedCategory === 'All' ? this.state.assets() : this.state.assets().filter((asset) => asset.category === this.selectedCategory);
  }

  statusClasses(status: AssetStatus): string {
    return status === 'In use' ? 'bg-emerald-50 text-emerald-700' : status === 'Repair' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700';
  }

  countStatus(status: AssetStatus): number {
    return this.state.assets().filter((asset) => asset.status === status).length;
  }
}

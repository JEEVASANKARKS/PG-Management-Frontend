import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { AssetCategory, AssetStatus, InventoryAsset } from '../../models/admin.models';

@Component({
  selector: 'app-inventory-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './inventory-management.component.html'
})
export class InventoryManagementComponent {
  readonly state = inject(AdminStateService);
  readonly categories: Array<AssetCategory | 'All'> = ['All', 'AC', 'Geyser', 'Smart TV', 'Mattress', 'Study table'];
  readonly assetCategories: AssetCategory[] = ['AC', 'Geyser', 'Smart TV', 'Mattress', 'Study table'];
  selectedCategory: AssetCategory | 'All' = 'All';
  isCreateOpen = false;
  selectedAsset: InventoryAsset | null = null;
  assetForm = { category: 'AC' as AssetCategory, assetName: '', propertyName: '', roomNumber: '', serialNumber: '', purpose: '', issue: '' };

  filteredAssets(): InventoryAsset[] {
    return this.selectedCategory === 'All' ? this.state.assets() : this.state.assets().filter((asset) => asset.category === this.selectedCategory);
  }

  statusClasses(status: AssetStatus): string {
    return status === 'In use' ? 'bg-emerald-50 text-emerald-700' : status === 'Repair' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700';
  }

  countStatus(status: AssetStatus): number {
    return this.state.assets().filter((asset) => asset.status === status).length;
  }

  openCreate(): void {
    this.assetForm = { category: 'AC', assetName: '', propertyName: this.state.properties()[0]?.name ?? '', roomNumber: '', serialNumber: '', purpose: '', issue: '' };
    this.isCreateOpen = true;
  }

  addAsset(): void {
    const form = this.assetForm;
    if (!form.assetName.trim() || !form.propertyName || !form.roomNumber.trim() || !form.serialNumber.trim()) return;
    this.state.addAsset({
      id: `asset-${Date.now()}`,
      category: form.category,
      assetName: form.assetName.trim(),
      propertyName: form.propertyName,
      roomNumber: form.roomNumber.trim(),
      serialNumber: form.serialNumber.trim(),
      purchaseDate: new Date().toISOString().slice(0, 10),
      status: form.issue.trim() ? 'Repair' : 'In use',
      lastService: 'Not serviced yet',
      nextService: 'Not scheduled',
      purpose: form.purpose.trim(),
      issue: form.issue.trim()
    });
    this.isCreateOpen = false;
  }

  viewAsset(asset: InventoryAsset): void {
    this.selectedAsset = asset;
  }

  closeAsset(): void {
    this.selectedAsset = null;
  }

  setAssetStatus(asset: InventoryAsset, status: AssetStatus): void {
    this.state.updateAsset(asset.id, { status });
    this.selectedAsset = { ...asset, status };
  }
}

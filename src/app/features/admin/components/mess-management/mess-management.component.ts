import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { FoodPackage, FoodPackageDay, FoodPackageSource, FoodVendor, MenuDay } from '../../models/admin.models';

@Component({
  selector: 'app-mess-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './mess-management.component.html'
})
export class MessManagementComponent {
  readonly state = inject(AdminStateService);
  readonly menuFields: Array<keyof Pick<MenuDay, 'breakfast' | 'lunch' | 'snacks' | 'dinner'>> = ['breakfast', 'lunch', 'snacks', 'dinner'];
  isVendorModalOpen = false;
  isPackageModalOpen = false;
  vendorVerified = false;
  vendorForm = { name: '', contactName: '', email: '', phone: '', gstNumber: '', documentName: '' };
  packageForm = { name: '', priceMonthly: 0, daysPerWeek: 7 as 5 | 7, vendorId: '' };

  averageRating(): string | null {
    if (!this.state.features().enableRatings || !this.state.menu().some((day) => day.feedbackCount > 0 && day.rating > 0)) return null;
    const menu = this.state.menu();
    const rated = menu.filter((day) => day.feedbackCount > 0 && day.rating > 0);
    return rated.length ? (rated.reduce((total, day) => total + day.rating, 0) / rated.length).toFixed(1) : null;
  }

  displayField(field: string): string {
    return field.charAt(0).toUpperCase() + field.slice(1);
  }

  sumFeedback(total: number, day: MenuDay): number {
    return total + day.feedbackCount;
  }

  openVendorModal(): void {
    this.vendorVerified = false;
    this.vendorForm = { name: '', contactName: '', email: '', phone: '', gstNumber: '', documentName: '' };
    this.isVendorModalOpen = true;
  }

  setVendorDocument(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.vendorForm.documentName = file.name;
  }

  submitVendor(): void {
    const value = this.vendorForm;
    if (!this.vendorVerified || Object.values(value).some((item) => !item.trim())) return;
    const vendor: FoodVendor = { ...value, id: `vendor-${Date.now()}`, status: 'Verified' };
    this.state.addFoodVendor(vendor);
    this.packageForm.vendorId = vendor.id;
    this.state.setMessMode('External');
    this.isVendorModalOpen = false;
  }

  openPackageModal(): void {
    this.packageForm = { name: '', priceMonthly: 0, daysPerWeek: 7, vendorId: this.verifiedVendors()[0]?.id ?? '' };
    this.isPackageModalOpen = true;
  }

  submitPackage(source: FoodPackageSource): void {
    const value = this.packageForm;
    const vendor = this.state.foodVendors().find((item) => item.id === value.vendorId && item.status === 'Verified');
    if (!value.name.trim() || value.priceMonthly <= 0 || (source === 'External' && !vendor)) return;
    const days: FoodPackageDay[] = this.state.menu().slice(0, value.daysPerWeek).map((day) => ({
      day: day.day,
      breakfast: day.breakfast,
      lunch: day.lunch,
      snacks: day.snacks,
      dinner: day.dinner
    }));
    const foodPackage: FoodPackage = {
      id: `food-${Date.now()}`,
      name: value.name.trim(),
      source,
      priceMonthly: Number(value.priceMonthly),
      daysPerWeek: value.daysPerWeek,
      days,
      vendorId: vendor?.id,
      vendorName: vendor?.name
    };
    this.state.addFoodPackage(foodPackage);
    this.isPackageModalOpen = false;
  }

  verifiedVendors(): FoodVendor[] {
    return this.state.foodVendors().filter((vendor) => vendor.status === 'Verified');
  }

  packagesForMode(): FoodPackage[] {
    return this.state.foodPackages().filter((foodPackage) => foodPackage.source === this.state.messMode());
  }

  feedbackCount(): number {
    return this.state.menu().reduce(this.sumFeedback, 0);
  }
}

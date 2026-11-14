import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

interface NavigationItem {
  label: string;
  caption: string;
  route: string;
  icon: 'dashboard' | 'property' | 'room' | 'finance' | 'tenant' | 'maintenance' | 'food' | 'visitor' | 'inventory' | 'staff';
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './admin-layout.component.html'
})
export class AdminLayoutComponent {
  isMobileMenuOpen = false;

  readonly navigationItems: NavigationItem[] = [
    { label: 'Overview', caption: 'Command center', route: '/admin', icon: 'dashboard' },
    { label: 'Properties', caption: 'Branches & buildings', route: '/admin/properties', icon: 'property' },
    { label: 'Rooms & beds', caption: 'Space configuration', route: '/admin/spaces', icon: 'room' },
    { label: 'Tenants & E-KYC', caption: 'Onboarding & documents', route: '/admin/tenants', icon: 'tenant' },
    { label: 'Financials', caption: 'Rent & expenses', route: '/admin/finance', icon: 'finance' },
    { label: 'Maintenance desk', caption: 'Tickets & complaints', route: '/admin/maintenance', icon: 'maintenance' },
    { label: 'Mess & menu', caption: 'Food scheduling', route: '/admin/mess', icon: 'food' },
    { label: 'Visitors & gate pass', caption: 'Entry registry', route: '/admin/visitors', icon: 'visitor' },
    { label: 'Inventory & assets', caption: 'Room equipment', route: '/admin/inventory', icon: 'inventory' },
    { label: 'Staff & access', caption: 'RBAC permissions', route: '/admin/staff', icon: 'staff' }
  ];

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }
}
